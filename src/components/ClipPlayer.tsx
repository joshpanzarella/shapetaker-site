"use client";

import { useEffect, useRef } from "react";

// One of the interactive manual's clips. It plays muted on a loop while it is on screen, and stops when it
// is scrolled away. The controls stay, so it can always be paused or heard. With reduced motion asked for it
// never starts by itself: the poster, to play by hand.
export function ClipPlayer({ mp4, poster, label }: { mp4: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="clip-player"
      src={mp4}
      poster={poster}
      muted
      loop
      playsInline
      controls
      preload="none"
      aria-label={label}
      width={640}
      height={560}
    />
  );
}
