import { useEffect, useRef } from "react";

// Video que solo carga y reproduce cuando está visible (videotaco1 pesa ~32 MB).
export default function LazyVideo({ src, poster, className, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} aria-label={label} className={className} src={src} poster={poster} muted loop playsInline preload="none" />;
}
