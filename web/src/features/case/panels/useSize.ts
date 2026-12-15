// Give a chart the current size of its box, so it redraws when that changes.
// In:  nothing. Out: a ref to attach, and the box's width and height.

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * An element's content size, kept current with a ResizeObserver.
 *
 * @returns A ref to attach and the element's width and height in CSS px.
 */
export function useSize<T extends HTMLElement>(): [
  RefObject<T | null>,
  { width: number; height: number },
] {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (element === null) {
      return undefined;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry !== undefined) {
        setSize({
          width: Math.round(entry.contentRect.width),
          height: Math.round(entry.contentRect.height),
        });
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);
  return [ref, size];
}
