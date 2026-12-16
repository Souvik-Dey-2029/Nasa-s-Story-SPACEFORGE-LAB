/**
 * Lightweight Browser-Level Anti-Download & Extraction Deterrents
 * Restricts context menus on protected media, stops drag-and-drop asset extraction,
 * and intercepts page save shortcuts without affecting inputs or accessibility.
 */

export function initAntiDownloadDeterrents(): () => void {
  if (typeof window === 'undefined') return () => {};

  // 1. Context-menu deterrent on protected visual media & 3D canvas
  const handleContextMenu = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    // Allow normal context menu on inputs, textareas, and select elements
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      return;
    }

    // Intercept right-click on 3D canvas, images, videos, and protected presentation layers
    if (
      target.tagName === 'CANVAS' ||
      target.tagName === 'IMG' ||
      target.tagName === 'VIDEO' ||
      target.closest('canvas') ||
      target.closest('.cinematic-sticky-stage') ||
      target.closest('.cinematic-scroll-track')
    ) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // 2. Prevent drag-and-drop extraction of visual assets
  const handleDragStart = (e: DragEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (
      target.tagName === 'IMG' ||
      target.tagName === 'CANVAS' ||
      target.tagName === 'VIDEO' ||
      target.closest('.cinematic-sticky-stage')
    ) {
      e.preventDefault();
    }
  };

  // 3. Intercept common save page / view source shortcuts (Ctrl+S, Ctrl+U, Cmd+S, Cmd+U)
  const handleKeyDown = (e: KeyboardEvent) => {
    const isCtrlOrCmd = e.ctrlKey || e.metaKey;
    if (!isCtrlOrCmd) return;

    const key = e.key.toLowerCase();
    // Intercept Save Page (S) and View Source (U)
    if (key === 's' || key === 'u') {
      const target = e.target as HTMLElement | null;
      // Do not block if user is typing in an input or code editor
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    }
  };

  window.addEventListener('contextmenu', handleContextMenu, { capture: true });
  window.addEventListener('dragstart', handleDragStart, { capture: true });
  window.addEventListener('keydown', handleKeyDown, { capture: true });

  return () => {
    window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
    window.removeEventListener('dragstart', handleDragStart, { capture: true });
    window.removeEventListener('keydown', handleKeyDown, { capture: true });
  };
}

