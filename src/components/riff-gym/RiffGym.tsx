"use client";

import { useEffect, useRef } from "react";
import "./riff-gym.css";

// The app itself is framework-free (engine.js). This loads it in the browser only, and shuts down its sound,
// timers and key handlers when the visitor leaves the page.
export function RiffGym() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let app: { destroy(): void } | undefined;
    let gone = false;

    import("./engine").then(({ mountRiffGym }) => {
      if (gone || !root.current) return;
      app = mountRiffGym(root.current, { debug: process.env.NODE_ENV !== "production" });
    });

    return () => {
      gone = true;
      app?.destroy();
    };
  }, []);

  return <div className="riff-gym" ref={root} />;
}
