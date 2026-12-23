import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

interface LoadState<T> {
  data: T | null;
  failed: boolean;
  loading: boolean;
}

/** Loads when the screen gains focus and `enabled` is true; keeps the last data on screen while it refreshes. */
export function useLoad<T>(load: () => Promise<T>, enabled: boolean) {
  const [state, setState] = useState<LoadState<T>>({ data: null, failed: false, loading: enabled });
  const loadRef = useRef(load);
  loadRef.current = load;
  const seq = useRef(0);

  const reload = useCallback(async () => {
    const mine = ++seq.current;
    setState((s) => ({ data: s.data, failed: false, loading: s.data === null }));
    try {
      const data = await loadRef.current();
      if (mine === seq.current) setState({ data, failed: false, loading: false });
    } catch {
      if (mine === seq.current) setState((s) => ({ data: s.data, failed: true, loading: false }));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (enabled) {
        void reload();
      } else {
        seq.current++;
        setState({ data: null, failed: false, loading: false });
      }
    }, [enabled, reload]),
  );

  const setData = useCallback((update: (data: T) => T) => {
    setState((s) => (s.data === null ? s : { ...s, data: update(s.data) }));
  }, []);

  return { ...state, reload, setData };
}
