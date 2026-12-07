/**
 * Decorative CSS snow. Transform/opacity only (no layout, no JS per frame),
 * hidden under reduced motion. Positions are fixed per index so a re-render
 * never reshuffles the flakes.
 */
export function Snowfall({ count = 18, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`snowfall ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        // Cheap deterministic spread (golden-ratio stepping).
        const f = (i * 0.618034) % 1;
        const g = (i * 0.414214) % 1;
        return (
          <i
            key={i}
            style={{
              left: `${(f * 100).toFixed(2)}%`,
              animationDelay: `${(-g * 12).toFixed(2)}s`,
              animationDuration: `${(9 + g * 9).toFixed(2)}s`,
              width: `${(2 + f * 3).toFixed(1)}px`,
              height: `${(2 + f * 3).toFixed(1)}px`,
              opacity: 0.35 + g * 0.5,
            }}
          />
        );
      })}
    </div>
  );
}
