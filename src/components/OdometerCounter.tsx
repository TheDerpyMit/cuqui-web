import { useEffect, useRef, useState } from 'react';

interface OdometerCounterProps {
  target: number;
  suffix?: string;
  formatComma?: boolean;
}

export function OdometerCounter({ target, suffix = '', formatComma = true }: OdometerCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(target);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || started.current) return;
        started.current = true;
        const duration = 900;
        const start = performance.now();

        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setValue(Math.round(target * eased));
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  const formatted = formatComma ? value.toLocaleString('en-US') : String(value);
  return (
    <span ref={ref}>
      {formatted}
      {suffix}
    </span>
  );
}
