import { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { imageUrl } from '../utils/helpers';

/**
 * Draggable before / after comparison. Works with mouse, touch and keyboard
 * (arrow keys move the divider when the handle is focused).
 */
export default function BeforeAfter({ before, after, className }) {
  const [position, setPosition] = useState(52);
  const containerRef = useRef(null);
  const dragging = useRef(false);

  const updateFromClientX = useCallback((clientX) => {
    const node = containerRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(98, Math.max(2, next)));
  }, []);

  const handlePointerDown = (event) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event) => {
    if (!dragging.current) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = () => {
    dragging.current = false;
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') setPosition((p) => Math.max(2, p - 4));
    if (event.key === 'ArrowRight') setPosition((p) => Math.min(98, p + 4));
  };

  return (
    <div
      ref={containerRef}
      className={`group relative aspect-[16/10] w-full select-none overflow-hidden bg-forest-deep ${className || ''}`}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerDown={handlePointerDown}
    >
      <img src={imageUrl(after)} alt="After the redesign" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <img src={imageUrl(before)} alt="Before the redesign" className="h-full w-full object-cover" />
        <span className="absolute left-4 top-4 bg-forest-deep/85 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-bone">
          Before
        </span>
      </div>
      <span
        className="absolute right-4 top-4 bg-bone/90 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-forest"
        style={{ opacity: position > 92 ? 0 : 1 }}
      >
        After
      </span>

      <div
        className="absolute inset-y-0 w-px bg-bone/90"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      />
      <button
        type="button"
        onKeyDown={handleKeyDown}
        aria-label="Drag to compare before and after"
        className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-bone bg-bone text-forest shadow-lg transition-transform hover:scale-105"
        style={{ left: `${position}%` }}
      >
        <MoveHorizontal size={17} />
      </button>
    </div>
  );
}
