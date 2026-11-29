import { useEffect, useRef, useState } from "react";

/**
 * Hook that debounces updates to avoid re-rendering on every keystroke.
 * Returns [value, setValue] where setValue updates local state immediately
 * but only calls the callback after the delay.
 */
export function useDebouncedCallback(callback, delay = 500) {
  const timeoutRef = useRef(null);
  const callbackRef = useRef(callback);

  // Keep callback ref up to date
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (...args) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      callbackRef.current(...args);
    }, delay);
  };
}

/**
 * Hook for controlled inputs that sync to external store with debounce.
 * The input value is managed locally for immediate response,
 * and synced to the store after the delay.
 */
export function useDebouncedValue(initialValue, onChange, delay = 500) {
  const [value, setValue] = useState(initialValue);
  const debouncedOnChange = useDebouncedCallback(onChange, delay);
  const isFirstRender = useRef(true);

  // Sync external value changes (e.g., from remote sync)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setValue(initialValue);
  }, [initialValue]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setValue(newValue);
    debouncedOnChange(newValue);
  };

  return [value, handleChange];
}
