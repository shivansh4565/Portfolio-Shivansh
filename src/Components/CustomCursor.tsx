import React, { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

const CustomCursor: React.FC = () => {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;

    if (!dot || !ring) return;

    const isTouchDevice = window.matchMedia(
      "(hover: none), (pointer: coarse)"
    ).matches;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (isTouchDevice || prefersReducedMotion) return;

    let mouseX = 0;
    let mouseY = 0;

    let trailX = 0;
    let trailY = 0;

    let isVisible = false;
    let isHovered = false;
    let animationFrameId = 0;

    const animate = () => {
      // Smooth trailing movement
      trailX += (mouseX - trailX) * 0.28;
      trailY += (mouseY - trailY) * 0.28;

      ring.style.transform = `
        translate3d(${trailX}px, ${trailY}px, 0)
        translate(-50%, -50%)
        scale(${isHovered ? 1.45 : 1})
      `;

      if (
        Math.abs(mouseX - trailX) > 0.1 ||
        Math.abs(mouseY - trailY) > 0.1
      ) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        animationFrameId = 0;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Instant inner dot movement
      dot.style.transform = `
        translate3d(${mouseX}px, ${mouseY}px, 0)
        translate(-50%, -50%)
      `;

      // Prevent jumping when entering the viewport
      if (!isVisible) {
        trailX = mouseX;
        trailY = mouseY;

        dot.style.opacity = "1";
        ring.style.opacity = "1";

        isVisible = true;
      }

      const target = e.target;

      const hovered =
        target instanceof Element &&
        Boolean(
          target.closest(
            'a, button, input, textarea, select, label, [role="button"], [data-cursor-hover]'
          )
        );

      if (hovered !== isHovered) {
        isHovered = hovered;

        ring.dataset.hovered = String(hovered);
        dot.dataset.hovered = String(hovered);
      }

      // Run animation only when needed
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    const handleMouseLeave = () => {
      isVisible = false;

      dot.style.opacity = "0";
      ring.style.opacity = "0";

      cancelAnimationFrame(animationFrameId);
      animationFrameId = 0;
    };

    window.addEventListener("mousemove", handleMouseMove, {
      passive: true,
    });

    document.documentElement.addEventListener(
      "mouseleave",
      handleMouseLeave
    );

    window.addEventListener("blur", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);

      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeave
      );

      window.removeEventListener("blur", handleMouseLeave);

      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      {/* Glowing Silver Inner Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] rounded-full"
        style={{
          width: "7px",
          height: "7px",
          opacity: 0,

          background:
            "radial-gradient(circle, #FFFFFF 0%, #E5E7EB 35%, #C0C0C0 70%, #94A3B8 100%)",

          boxShadow: isLight
            ? "0 0 5px #94A3B8, 0 0 10px rgba(100,116,139,0.65)"
            : "0 0 6px #FFFFFF, 0 0 12px #C0C0C0, 0 0 20px rgba(255,255,255,0.65)",

          willChange: "transform",
          transition: "opacity 150ms ease",
        }}
      />

      {/* Glowing Silver Outer Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="custom-cursor-ring pointer-events-none fixed left-0 top-0 z-[9998] rounded-full"
        style={{
          width: "30px",
          height: "30px",
          opacity: 0,

          border: isLight
            ? "1.5px solid rgba(100,116,139,0.8)"
            : "1.5px solid rgba(229,231,235,0.85)",

          boxShadow: isLight
            ? "0 0 8px rgba(100,116,139,0.35)"
            : "0 0 10px rgba(192,192,192,0.6), inset 0 0 6px rgba(255,255,255,0.15)",

          willChange: "transform",

          transition:
            "opacity 150ms ease, background-color 200ms ease, box-shadow 200ms ease",
        }}
      />

      <style>{`
        .custom-cursor-ring[data-hovered="true"] {
          background-color: rgba(192, 192, 192, 0.10);
          box-shadow:
            0 0 12px rgba(192, 192, 192, 0.8),
            0 0 22px rgba(192, 192, 192, 0.4),
            inset 0 0 10px rgba(255, 255, 255, 0.15) !important;
        }

        @media (hover: none), (pointer: coarse),
               (prefers-reduced-motion: reduce) {
          .custom-cursor-ring {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
};

export default CustomCursor;
