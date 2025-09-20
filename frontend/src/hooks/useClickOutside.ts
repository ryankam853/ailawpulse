import { useEffect, useRef, RefObject } from 'react';

export interface UseClickOutsideOptions {
  enabled?: boolean;
  eventType?: 'mousedown' | 'mouseup' | 'click' | 'touchstart';
}

export function useClickOutside<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T>,
  handler: (event: MouseEvent | TouchEvent) => void,
  options: UseClickOutsideOptions = {}
): void {
  const {
    enabled = true,
    eventType = 'mousedown'
  } = options;

  useEffect(() => {
    if (!enabled) return;

    const listener = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      
      // 檢查點擊的元素是否在目標元素內部
      if (!ref.current || ref.current.contains(target)) {
        return;
      }
      
      handler(event);
    };

    document.addEventListener(eventType, listener);
    
    return () => {
      document.removeEventListener(eventType, listener);
    };
  }, [ref, handler, enabled, eventType]);
}

export default useClickOutside;
