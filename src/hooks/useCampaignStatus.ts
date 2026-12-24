import { useState, useEffect, useCallback } from 'react';
import {
  BAR_DISMISSED_PREFIX,
  FALLBACK_PORTFOLIO_CAMPAIGN,
  getCampaignApiUrl,
  getISTYear,
  isWindowActive,
  type ActiveCampaign,
} from '../config/CampaignConfig';

interface SharedState {
  loaded: boolean;
  campaign: ActiveCampaign | null;
  istYear: number;
  fetchedAt: number;
}

let sharedState: SharedState = {
  loaded: false,
  campaign: null,
  istYear: getISTYear(),
  fetchedAt: 0,
};

let inFlight: Promise<SharedState> | null = null;
const listeners = new Set<(s: SharedState) => void>();

function notify() {
  listeners.forEach((fn) => fn(sharedState));
}

async function fetchPortfolioCampaign(force = false): Promise<SharedState> {
  const now = Date.now();
  if (!force && sharedState.loaded && now - sharedState.fetchedAt < 60000) {
    return sharedState;
  }
  if (!force && inFlight) {
    return inFlight;
  }

  inFlight = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const url = getCampaignApiUrl();
      const sep = url.includes('?') ? '&' : '?';
      const res = await fetch(`${url}${sep}_t=${Date.now()}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (res.ok) {
        const data = await res.json();
        sharedState = {
          loaded: true,
          campaign: data?.campaign || null,
          istYear: data?.istYear || getISTYear(),
          fetchedAt: Date.now(),
        };
        notify();
        return sharedState;
      }
      throw new Error(`HTTP ${res.status}`);
    } catch {
      if (!sharedState.loaded) {
        sharedState = {
          loaded: true,
          campaign: FALLBACK_PORTFOLIO_CAMPAIGN,
          istYear: getISTYear(),
          fetchedAt: Date.now(),
        };
        notify();
      }
      return sharedState;
    } finally {
      clearTimeout(timer);
      inFlight = null;
    }
  })();

  return inFlight;
}

if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    const ch = new BroadcastChannel('gyanvani_cms_channel');
    ch.onmessage = (event) => {
      if (event.data?.type === 'CAMPAIGN_UPDATED') {
        fetchPortfolioCampaign(true);
      }
    };
  } catch {
    /* ignore */
  }
}

function isPageReloadNavigation(): boolean {
  try {
    if (typeof window === 'undefined' || !window.performance) return false;
    const entries = window.performance.getEntriesByType?.('navigation') as PerformanceNavigationTiming[] | undefined;
    if (entries && entries.length > 0) {
      return entries[0].type === 'reload';
    }
    return false;
  } catch {
    return false;
  }
}

function isBarSuppressedByRule(campaign: ActiveCampaign | null, campaignKey: string): boolean {
  if (!campaign) return false;
  const bar = campaign.announcement || {};
  const showOnRefresh = Boolean(bar.showAgainOnRefresh);
  const showOnReopen = Boolean(bar.showAgainOnReopen);
  const key = `${BAR_DISMISSED_PREFIX}${campaignKey}`;

  try {
    if (showOnRefresh && showOnReopen) return false;
    if (!showOnRefresh && showOnReopen) {
      return sessionStorage.getItem(key) === '1';
    }
    if (showOnRefresh && !showOnReopen) {
      if (isPageReloadNavigation()) return false;
      return localStorage.getItem(key) === '1';
    }
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function useCampaignStatus() {
  const [state, setState] = useState<SharedState>(sharedState);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [barDismissed, setBarDismissed] = useState(false);

  useEffect(() => {
    const handler = (next: SharedState) => setState(next);
    listeners.add(handler);
    fetchPortfolioCampaign(false);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const campaign = state.campaign;
  const campaignKey = campaign?.slug || campaign?.id || 'default';

  useEffect(() => {
    if (!campaign) {
      setBarDismissed(false);
      return;
    }
    setBarDismissed(isBarSuppressedByRule(campaign, campaignKey));
  }, [campaign, campaignKey, state.fetchedAt]);

  const dismissBar = useCallback(() => {
    const bar = campaign?.announcement || {};
    const key = `${BAR_DISMISSED_PREFIX}${campaignKey}`;
    try {
      if (bar.showAgainOnReopen && !bar.showAgainOnRefresh) {
        sessionStorage.setItem(key, '1');
      } else if (!(bar.showAgainOnRefresh && bar.showAgainOnReopen)) {
        localStorage.setItem(key, '1');
      }
    } catch {
      /* ignore */
    }
    setBarDismissed(true);
  }, [campaign, campaignKey]);

  const isCampaignWindowActive = Boolean(
    campaign && isWindowActive(campaign.startAt, campaign.endAt, nowMs)
  );
  const barSuppressedNow = barDismissed || isBarSuppressedByRule(campaign, campaignKey);
  const isBarVisible = Boolean(
    isCampaignWindowActive &&
    campaign?.announcement?.enabled &&
    campaign?.announcement?.text &&
    isWindowActive(
      campaign.announcement.startAt || campaign.startAt,
      campaign.announcement.endAt || campaign.endAt,
      nowMs
    ) &&
    !barSuppressedNow
  );
  const isHeroBadgeVisible = Boolean(
    isCampaignWindowActive &&
    campaign?.heroBadge?.enabled &&
    campaign?.heroBadge?.text &&
    isWindowActive(
      campaign.heroBadge.startAt || campaign.startAt,
      campaign.heroBadge.endAt || campaign.endAt,
      nowMs
    )
  );

  const computedYear = getISTYear(nowMs);

  return {
    campaign,
    istYear: Math.max(computedYear, state.istYear || computedYear),
    isBarVisible,
    isHeroBadgeVisible,
    dismissBar,
  };
}
