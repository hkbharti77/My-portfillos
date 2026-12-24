import { Sparkles } from 'lucide-react';
import { useCampaignStatus } from '../hooks/useCampaignStatus';

/**
 * Small, understated animated festive badge for the personal portfolio.
 * Auto-hides cleanly when campaign expires in IST.
 */
export default function NewYearBadge() {
  const { campaign, isHeroBadgeVisible } = useCampaignStatus();

  if (!isHeroBadgeVisible || !campaign?.heroBadge) return null;

  const theme = campaign.theme || {};
  const badge = campaign.heroBadge;
  const accent = theme.accentColor || '#FFD700';

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-label-mono uppercase tracking-widest border shadow-xs animate-fade-in"
      style={{
        backgroundColor: `${theme.cardColor || '#0B1220'}E6`,
        borderColor: `${accent}66`,
        color: theme.textColor || '#FFFFFF',
      }}
    >
      <Sparkles className="w-3 h-3 animate-pulse motion-reduce:animate-none" style={{ color: accent }} />
      <span>{badge.text}</span>
      {badge.year && <span className="font-bold" style={{ color: accent }}>{badge.year}</span>}
    </span>
  );
}
