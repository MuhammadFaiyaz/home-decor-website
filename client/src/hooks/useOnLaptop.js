import { useEffect } from "react";

/* Calls `callback` when the screen grows to laptop size (1024px).
 Pass a stable function (useCallback).*/

export const useOnLaptop = (callback) => {
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = (event) => event.matches && callback();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [callback]);
};
