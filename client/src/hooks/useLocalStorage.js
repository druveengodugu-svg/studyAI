import { useCallback, useState } from "react";

/**
 * Reusable custom hook that synchronizes React state with localStorage.
 * Safely handles JSON parsing errors, missing keys, and storage restrictions,
 * and supports functional state updates like useState.
 *
 * @param {string} key - localStorage key name.
 * @param {*} initialValue - Fallback value (or initializer function) when storage is empty/invalid.
 * @returns {[*, Function]} State value and setter function.
 */
const useLocalStorage = (key, initialValue) => {
  const resolveInitialValue = () =>
    typeof initialValue === "function" ? initialValue() : initialValue;

  const [storedValue, setStoredValue] = useState(() => {
    try {
      const rawItem = localStorage.getItem(key);
      if (rawItem === null) {
        return resolveInitialValue();
      }
      return JSON.parse(rawItem);
    } catch {
      return resolveInitialValue();
    }
  });

  const setValue = useCallback(
    (valueOrUpdater) => {
      setStoredValue((prevValue) => {
        const nextValue =
          typeof valueOrUpdater === "function"
            ? valueOrUpdater(prevValue)
            : valueOrUpdater;

        try {
          if (nextValue === undefined || nextValue === null) {
            localStorage.removeItem(key);
          } else {
            localStorage.setItem(key, JSON.stringify(nextValue));
          }
        } catch {
          // Ignore localStorage write errors (e.g., quota exceeded or private browsing)
        }

        return nextValue;
      });
    },
    [key]
  );

  return [storedValue, setValue];
};

export default useLocalStorage;
