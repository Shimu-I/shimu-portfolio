import { useEffect, useRef, useState } from "react";
import { cleanStyles, type Styles } from "@/lib/styles";
import { loadStyles } from "./styles-actions";

// The sizes, colours and looks being worked on, with a way back.
export function useStyles() {
  const [styles, setStyles] = useState<Styles | null>(null);
  // whether some of them wait to be published
  const [changed, setChanged] = useState(false);
  const [past, setPast] = useState<Styles[]>([]);
  const [future, setFuture] = useState<Styles[]>([]);
  const last = useRef(0);

  useEffect(() => {
    loadStyles().then(setStyles);
  }, []);

  const change = (next: Styles) => {
    // one drag of a slider is one step back
    const now = Date.now();
    if (styles && now - last.current > 600)
      setPast((p) => [...p.slice(-49), styles]);
    last.current = now;
    setFuture([]);
    setStyles(cleanStyles(next).value);
    setChanged(true);
  };
  const step = (from: Styles[], back: boolean) => {
    const to = from.at(-1);
    if (!to || !styles) return;
    (back ? setPast : setFuture)(from.slice(0, -1));
    (back ? setFuture : setPast)((other) => [...other, styles]);
    last.current = 0;
    setStyles(to);
    setChanged(true);
  };
  return {
    styles,
    changed,
    change,
    published: () => setChanged(false),
    undo: past.length ? () => step(past, true) : undefined,
    redo: future.length ? () => step(future, false) : undefined,
  };
}
export type StyleWork = ReturnType<typeof useStyles>;
