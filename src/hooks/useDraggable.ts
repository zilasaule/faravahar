import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent, RefObject } from 'react';

export interface Position {
  x: number;
  y: number;
}

export interface UseDraggableOptions {
  initialPosition: Position;
  /**
   * How to compute the drag offset at drag start:
   * - 'position': offset = clientXY - element's CSS left/top (position state)
   * - 'rect': offset = clientXY - getBoundingClientRect() (actual rendered position, accounts for parent offsets)
   */
  offsetMode?: 'position' | 'rect';
  /**
   * Minimum pointer movement (in px) before dragging is considered active.
   * Allows taps on child elements (e.g. checkboxes) to fire click events
   * without starting a drag.
   * @default 5
   */
  dragThreshold?: number;
}

export interface UseDraggableReturn {
  position: Position;
  isDragging: boolean;
  componentRef: RefObject<HTMLDivElement | null>;
  handleMouseDown: (e: ReactMouseEvent) => void;
  handleTouchStart: (e: ReactTouchEvent) => void;
}

const useDraggable = ({
  initialPosition,
  offsetMode = 'position',
  dragThreshold = 5,
}: UseDraggableOptions): UseDraggableReturn => {
  const [position, setPosition] = useState<Position>(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<Position>({ x: 0, y: 0 });
  const pointerStartRef = useRef<Position>({ x: 0, y: 0 });
  const hasMovedRef = useRef(false);
  const componentRef = useRef<HTMLDivElement>(null);

  const startDrag = useCallback((clientX: number, clientY: number) => {
    if (offsetMode === 'rect' && componentRef.current) {
      const rect = componentRef.current.getBoundingClientRect();
      dragStartRef.current = {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    } else {
      dragStartRef.current = {
        x: clientX - position.x,
        y: clientY - position.y,
      };
    }
    pointerStartRef.current = { x: clientX, y: clientY };
    hasMovedRef.current = false;
    setIsDragging(true);
  }, [offsetMode, position]);

  const moveDrag = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;
    const dx = clientX - pointerStartRef.current.x;
    const dy = clientY - pointerStartRef.current.y;
    if (!hasMovedRef.current && Math.sqrt(dx * dx + dy * dy) < dragThreshold) {
      return;
    }
    hasMovedRef.current = true;
    setPosition({
      x: clientX - dragStartRef.current.x,
      y: clientY - dragStartRef.current.y,
    });
  }, [isDragging, dragThreshold]);

  const endDrag = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Global listeners for mouse and touch move/end while dragging
  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if ('touches' in e && e.touches.length > 0) {
        // Touch event
        e.preventDefault();
        moveDrag(e.touches[0].clientX, e.touches[0].clientY);
      } else if ('clientX' in e) {
        // Mouse event
        moveDrag(e.clientX, e.clientY);
      }
    };

    const handleEnd = () => {
      endDrag();
    };

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleMove, { passive: false });
    document.addEventListener('touchend', handleEnd);
    document.addEventListener('touchcancel', handleEnd);

    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleMove);
      document.removeEventListener('touchend', handleEnd);
      document.removeEventListener('touchcancel', handleEnd);
    };
  }, [isDragging, moveDrag, endDrag]);

  const handleMouseDown = useCallback((e: ReactMouseEvent) => {
    startDrag(e.clientX, e.clientY);
  }, [startDrag]);

  // Note: no preventDefault() here. This allows normal taps on child elements
  // (e.g. checkboxes) to still fire click events after touchend.
  // Scrolling/zooming is prevented via `touch-action: none` CSS on draggable elements,
  // and touchmove on document calls preventDefault() while dragging.
  const handleTouchStart = useCallback((e: ReactTouchEvent) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      startDrag(touch.clientX, touch.clientY);
    }
  }, [startDrag]);

  return {
    position,
    isDragging,
    componentRef,
    handleMouseDown,
    handleTouchStart,
  };
};

export default useDraggable;