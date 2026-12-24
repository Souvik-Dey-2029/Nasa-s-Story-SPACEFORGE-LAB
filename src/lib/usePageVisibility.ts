import { useEffect, useState } from 'react';

/**
 * Tracks browser tab visibility so inactive WebGL canvases can pause rendering.
 */
export function usePageVisibility(): boolean {
  const [visible, setVisible] = useState(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  );

  useEffect(() => {
    const onVisChange = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  return visible;
}
