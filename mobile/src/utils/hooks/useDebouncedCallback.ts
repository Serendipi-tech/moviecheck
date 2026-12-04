import { useCallback, useEffect, useRef } from "react";

/**
 * Ritarda la chiamata di `callback` di `delayMs`: più chiamate ravvicinate si
 * accorpano nell'ultima, nessuna delle intermedie parte davvero. Serve ovunque
 * un tocco ripetuto (stepper, +/-) non debba tradursi in una richiesta a rete
 * per ogni tocco.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number,
): (...args: Args) => void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  return useCallback(
    (...args: Args) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => callbackRef.current(...args), delayMs);
    },
    [delayMs],
  );
}
