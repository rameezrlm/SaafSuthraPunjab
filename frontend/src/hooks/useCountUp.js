import { useEffect, useMemo, useState } from 'react';

export function useCountUp(target, { durationMs = 900 } = {}) {
  const t = Number(target || 0);
  const [value, setValue] = useState(0);
  const conf = useMemo(() => ({ durationMs, t }), [durationMs, t]);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const from = 0;
    const to = conf.t;
    const dur = conf.durationMs;

    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(from + (to - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [conf]);

  return value;
}

