import { useEffect } from 'react';

export function useClickOutside(ref, onOutside) {
  useEffect(() => {
    function onDown(e) {
      const el = ref?.current;
      if (!el) return;
      if (el.contains(e.target)) return;
      onOutside?.(e);
    }
    document.addEventListener('mousedown', onDown, { capture: true });
    document.addEventListener('touchstart', onDown, { capture: true });
    return () => {
      document.removeEventListener('mousedown', onDown, { capture: true });
      document.removeEventListener('touchstart', onDown, { capture: true });
    };
  }, [ref, onOutside]);
}

