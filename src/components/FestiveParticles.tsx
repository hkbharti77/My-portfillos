import { useMemo } from 'react';

interface FestiveParticlesProps {
  variant?: string;
  accentColor?: string;
  count?: number;
}

const PALETTES: Record<string, string[]> = {
  'gold-sparkles': ['#FFD700', '#FFF1A8', '#F5C542', '#FFFFFF'],
  tricolor: ['#FF9933', '#FFFFFF', '#138808', '#FFD700'],
  'holi-dots': ['#EC4899', '#FBBF24', '#00C853', '#38BDF8'],
  'diwali-glow': ['#FFD700', '#F59E0B', '#FDE68A', '#FB923C'],
};

/**
 * Lightweight CSS twinkle particles for the slim portfolio banner.
 * Disabled automatically when prefers-reduced-motion is active.
 */
export default function FestiveParticles({
  variant = 'gold-sparkles',
  accentColor,
  count = 10,
}: FestiveParticlesProps) {
  const dots = useMemo(() => {
    if (!variant || variant === 'none') return [];
    const palette = PALETTES[variant] || PALETTES['gold-sparkles'];
    return Array.from({ length: Math.min(16, Math.max(0, count)) }, (_, i) => ({
      id: i,
      left: `${((i * 41 + 9) % 94) + 3}%`,
      top: `${((i * 29 + 17) % 72) + 14}%`,
      color: accentColor && i % 3 === 0 ? accentColor : palette[i % palette.length],
      delay: `${((i % 5) * 0.55).toFixed(2)}s`,
    }));
  }, [variant, accentColor, count]);

  if (dots.length === 0) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
      aria-hidden="true"
    >
      {dots.map((d) => (
        <span
          key={d.id}
          className="absolute w-1 h-1 rounded-full animate-pulse opacity-65"
          style={{
            left: d.left,
            top: d.top,
            backgroundColor: d.color,
            boxShadow: `0 0 5px ${d.color}`,
            animationDelay: d.delay,
          }}
        />
      ))}
    </div>
  );
}
