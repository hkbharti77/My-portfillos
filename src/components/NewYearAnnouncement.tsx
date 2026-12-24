import { useEffect, useRef } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { TabType } from '../types';
import FestiveParticles from './FestiveParticles';
import { useCampaignStatus } from '../hooks/useCampaignStatus';

interface NewYearAnnouncementProps {
  onTabChange?: (tab: TabType) => void;
}

export default function NewYearAnnouncement({ onTabChange }: NewYearAnnouncementProps) {
  const { campaign, isBarVisible, dismissBar } = useCampaignStatus();
  const barRef = useRef<HTMLDivElement | null>(null);

  // Sync exact bar height to CSS variable so fixed <Header /> & <main> shift cleanly without overlap
  useEffect(() => {
    const root = document.documentElement;
    if (!isBarVisible || !barRef.current) {
      root.style.setProperty('--portfolio-banner-offset', '0px');
      return undefined;
    }

    const updateOffset = () => {
      const h = barRef.current?.offsetHeight || 0;
      root.style.setProperty('--portfolio-banner-offset', `${h}px`);
    };

    updateOffset();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateOffset);
      observer.observe(barRef.current);
    }
    window.addEventListener('resize', updateOffset);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateOffset);
      root.style.setProperty('--portfolio-banner-offset', '0px');
    };
  }, [isBarVisible, campaign]);

  if (!isBarVisible || !campaign?.announcement) return null;

  const theme = campaign.theme || {};
  const bar = campaign.announcement;
  const ctaUrl = bar.ctaUrl || '#contact';

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (ctaUrl === '#contact' && onTabChange) {
      e.preventDefault();
      onTabChange('contact');
    }
  };

  return (
    <div
      ref={barRef}
      role="region"
      aria-label={campaign.name || 'Seasonal announcement'}
      className="focus-hide fixed top-0 left-0 right-0 z-[60] flex items-center justify-center overflow-hidden px-10 py-1.5 sm:py-0 border-b"
      style={{
        minHeight: `${bar.heightPx || 36}px`,
        background: `linear-gradient(90deg, ${theme.gradientFrom || '#0B1220'} 0%, ${theme.gradientTo || '#163A70'} 65%, ${theme.glowColor || '#2979FF'}55 100%)`,
        color: theme.textColor || '#FFFFFF',
        borderBottomColor: `${theme.accentColor || '#FFD700'}44`,
      }}
    >
      {bar.showParticles && (
        <FestiveParticles
          variant={theme.particleStyle || 'gold-sparkles'}
          accentColor={theme.accentColor || '#FFD700'}
          count={10}
        />
      )}

      <div className="relative z-10 max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[11px] sm:text-xs leading-snug">
        <span className="font-medium tracking-wide">
          {bar.badgeEmoji && <span className="mr-1.5" aria-hidden="true">{bar.badgeEmoji}</span>}
          {bar.text}
        </span>

        {bar.ctaLabel && (
          <a
            href={ctaUrl}
            onClick={handleCtaClick}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide transition hover:brightness-110 shrink-0"
            style={{
              backgroundColor: theme.ctaColor || '#00C853',
              color: '#05160C',
            }}
            {...(ctaUrl.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <span>{bar.ctaLabel}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
        )}
      </div>

      {bar.dismissible !== false && (
        <button
          type="button"
          onClick={dismissBar}
          aria-label="Dismiss announcement"
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full flex items-center justify-center border border-white/20 bg-black/30 hover:bg-white/15 text-white transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
