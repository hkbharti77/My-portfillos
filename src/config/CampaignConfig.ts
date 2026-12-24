import { getApiUrl } from '../services/apiConfig';

export const PORTFOLIO_SITE_ID = 'portfolio';
export const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
export const BAR_DISMISSED_PREFIX = 'hkbharti_campaign_bar_dismissed_';

export interface CampaignTheme {
  backgroundColor?: string;
  cardColor?: string;
  glowColor?: string;
  ctaColor?: string;
  accentColor?: string;
  textColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  particleStyle?: string;
}

export interface CampaignAnnouncement {
  enabled?: boolean;
  activeNow?: boolean;
  badgeEmoji?: string;
  text?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  heightPx?: number;
  dismissible?: boolean;
  showParticles?: boolean;
  showAgainOnRefresh?: boolean;
  showAgainOnReopen?: boolean;
  startAt?: string | null;
  endAt?: string | null;
}

export interface CampaignHeroBadge {
  enabled?: boolean;
  activeNow?: boolean;
  text?: string;
  year?: string;
  position?: string;
  startAt?: string | null;
  endAt?: string | null;
}

export interface ActiveCampaign {
  id: string;
  slug: string;
  name: string;
  preset?: string;
  startAt?: string | null;
  endAt?: string | null;
  theme?: CampaignTheme;
  announcement?: CampaignAnnouncement;
  heroBadge?: CampaignHeroBadge;
}

export function getCampaignApiUrl(): string {
  return getApiUrl(`/api/public/campaigns/active?site=${PORTFOLIO_SITE_ID}`);
}

export function getISTYear(nowMs: number = Date.now()): number {
  const istDate = new Date(nowMs + IST_OFFSET_MS);
  return istDate.getUTCFullYear();
}

export function isWindowActive(
  startAt?: string | null,
  endAt?: string | null,
  nowMs: number = Date.now()
): boolean {
  if (startAt) {
    const s = new Date(startAt).getTime();
    if (Number.isFinite(s) && nowMs < s) return false;
  }
  if (endAt) {
    const e = new Date(endAt).getTime();
    if (Number.isFinite(e) && nowMs >= e) return false;
  }
  return true;
}

/**
 * Offline fallback used ONLY if backend request fails (network/timeout).
 * Auto-activates Dec 28, 2026 00:00 IST and auto-expires Jan 6, 2027 00:00 IST.
 * Strictly NO promotional popup for the personal portfolio.
 */
export const FALLBACK_PORTFOLIO_CAMPAIGN: ActiveCampaign = {
  id: 'fallback-new-year-2027-portfolio',
  slug: 'new-year-2027-portfolio',
  name: 'Happy New Year 2027 — Portfolio',
  preset: 'new_year',
  startAt: '2026-12-28T00:00:00+05:30',
  endAt: '2027-01-06T00:00:00+05:30',
  theme: {
    backgroundColor: '#121212',
    cardColor: '#0B1220',
    glowColor: '#2979FF',
    ctaColor: '#00C853',
    accentColor: '#FFD700',
    textColor: '#FFFFFF',
    gradientFrom: '#0B1220',
    gradientTo: '#163A70',
    particleStyle: 'gold-sparkles',
  },
  announcement: {
    enabled: true,
    badgeEmoji: '🎉',
    text: "Happy New Year 2027! Building intelligent software, scalable systems and meaningful digital experiences. Let's build something together.",
    ctaLabel: 'Contact Me',
    ctaUrl: '#contact',
    heightPx: 36,
    dismissible: true,
    showParticles: true,
    startAt: '2026-12-28T00:00:00+05:30',
    endAt: '2027-01-06T00:00:00+05:30',
  },
  heroBadge: {
    enabled: true,
    text: 'New Year',
    year: '2027',
    position: 'hero-pill',
    startAt: '2026-12-28T00:00:00+05:30',
    endAt: '2027-01-06T00:00:00+05:30',
  },
};
