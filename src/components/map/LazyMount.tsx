"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Mounts children only once scrolled near the viewport (avoids loading the map until needed). */
export function LazyMount({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {show ? children : <div className="h-full w-full bg-pinka-soft" />}
    </div>
  );
}
