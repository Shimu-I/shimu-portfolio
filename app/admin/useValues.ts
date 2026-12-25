import { useEffect, useState } from "react";

// Inside a preview frame: what is typed in the editor beside it.
export function useValues<T>(
  saved: T,
  clean: (input: unknown) => { value: T },
) {
  const [value, setValue] = useState(saved);
  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.type === "cms-values")
        setValue(clean(e.data.values).value);
    };
    window.addEventListener("message", listen);
    window.parent.postMessage({ type: "cms-ready" }, location.origin);
    return () => window.removeEventListener("message", listen);
  }, [clean]);
  return value;
}
