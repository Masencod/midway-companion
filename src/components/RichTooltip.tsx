import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface RichTooltipProps {
  content: ReactNode;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  maxWidth?: number;
}

interface Coords {
  top: number;
  left: number;
  placedAbove: boolean;
  ready: boolean;
}

const VIEWPORT_MARGIN = 12;
const ANCHOR_GAP = 8;

export function RichTooltip({
  content,
  children,
  className = 'inline-flex',
  disabled = false,
  maxWidth = 360,
}: RichTooltipProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<Coords>({
    top: -9999,
    left: -9999,
    placedAbove: true,
    ready: false,
  });

  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const showSoon = useCallback(() => {
    if (disabled || !content) return;
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      setOpen(true);
    }, 65);
  }, [disabled, content, clearTimer]);

  const showNow = useCallback(() => {
    if (disabled || !content) return;
    clearTimer();
    setOpen(true);
  }, [disabled, content, clearTimer]);

  const hideNow = useCallback(() => {
    clearTimer();
    setOpen(false);
    setCoords((prev) => ({ ...prev, ready: false }));
  }, [clearTimer]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  // Dismiss on scroll, resize, or Escape so tooltips never float detached
  useEffect(() => {
    if (!open) return;
    const onDismiss = () => hideNow();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hideNow();
    };
    window.addEventListener('scroll', onDismiss, true);
    window.addEventListener('resize', onDismiss);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onDismiss, true);
      window.removeEventListener('resize', onDismiss);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, hideNow]);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current || !tipRef.current) return;

    const anchorRect = anchorRef.current.getBoundingClientRect();
    const tipRect = tipRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Prefer placing above; flip below if insufficient headroom
    const spaceAbove = anchorRect.top - VIEWPORT_MARGIN;
    const spaceBelow = vh - anchorRect.bottom - VIEWPORT_MARGIN;
    const placedAbove =
      spaceAbove >= tipRect.height + ANCHOR_GAP || spaceAbove >= spaceBelow;

    let top = placedAbove
      ? anchorRect.top - tipRect.height - ANCHOR_GAP
      : anchorRect.bottom + ANCHOR_GAP;

    // Clamp vertically inside viewport if tooltip is tall
    top = Math.max(VIEWPORT_MARGIN, Math.min(vh - tipRect.height - VIEWPORT_MARGIN, top));

    // Center horizontally on anchor, clamped inside viewport edges
    let left = anchorRect.left + anchorRect.width / 2 - tipRect.width / 2;
    left = Math.max(VIEWPORT_MARGIN, Math.min(vw - tipRect.width - VIEWPORT_MARGIN, left));

    setCoords({ top, left, placedAbove, ready: true });
  }, [open, content]);

  if (disabled || !content) {
    return <span className={className}>{children}</span>;
  }

  return (
    <>
      <span
        ref={anchorRef}
        className={className}
        onMouseEnter={showSoon}
        onMouseLeave={hideNow}
        onFocus={showNow}
        onBlur={hideNow}
      >
        {children}
      </span>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              maxWidth: `${Math.min(maxWidth, window.innerWidth - 24)}px`,
              zIndex: 9999,
            }}
            className={`pointer-events-none w-max rounded-lg border border-[#E5A93C]/35 bg-[#0D121A]/98 p-3.5 text-left text-[#F1F4F9] shadow-[0_18px_46px_rgba(0,0,0,0.8)] backdrop-blur-md transition-[opacity,transform] duration-150 ease-out ${
              coords.ready
                ? 'opacity-100 translate-y-0'
                : coords.placedAbove
                  ? 'opacity-0 translate-y-1'
                  : 'opacity-0 -translate-y-1'
            }`}
          >
            {content}
          </div>,
          document.body
        )}
    </>
  );
}
