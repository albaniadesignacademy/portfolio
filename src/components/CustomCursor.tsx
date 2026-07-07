import React, { useEffect, useState, useRef } from "react";
import { motion, useSpring, useMotionValue, useTransform } from "motion/react";

export function useCursorEvents(type: "link" | "embed" | "input" = "link") {
  return {
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const style = window.getComputedStyle(e.currentTarget);
      window.dispatchEvent(
        new CustomEvent("cursor-hover-enter", {
          detail: {
            rect,
            type,
            borderRadius: style.borderRadius,
            clientX: e.clientX,
            clientY: e.clientY,
          },
        })
      );
    },
    onMouseLeave: () => {
      window.dispatchEvent(new CustomEvent("cursor-hover-leave"));
    },
  };
}

export default function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hoverType, setHoverType] = useState<"link" | "embed" | "input" | null>(null);

  // Position of the micro white parent dot tracking mouse coordinate instantly
  const posX = useMotionValue(-100);
  const posY = useMotionValue(-100);

  // Absolute viewport dimensions of the outer follow circle/morphed outline
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  
  // Default values of standard 32x32 follow circle
  const rawWidth = useMotionValue(32);
  const rawHeight = useMotionValue(32);
  const rawRadius = useMotionValue(16);

  // Ref tracking hover state & active rect, avoiding CPU-heavy React state reads & re-renders
  const isHoveredRef = useRef(false);
  const activeRectRef = useRef<DOMRect | null>(null);
  const visibleRef = useRef(false);

  // Ultra responsive spring coefficients for high frames-per-second layout morph transitions
  const springX = useSpring(rawX, { stiffness: 450, damping: 30, mass: 0.5 });
  const springY = useSpring(rawY, { stiffness: 450, damping: 30, mass: 0.5 });
  const springWidth = useSpring(rawWidth, { stiffness: 400, damping: 28 });
  const springHeight = useSpring(rawHeight, { stiffness: 400, damping: 28 });
  const springRadius = useSpring(rawRadius, { stiffness: 400, damping: 28 });

  // Map spring numeric streams to pixel unit strings so standard CSS layout parses properly
  const widthStr = useTransform(springWidth, (v) => `${v}px`);
  const heightStr = useTransform(springHeight, (v) => `${v}px`);
  const radiusStr = useTransform(springRadius, (v) => `${v}px`);

  useEffect(() => {
    // Only bind custom physical behaviors on non-mobile/fine pointer screens
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    // A. Passive global tracker for free cursor movement
    const handleGlobalMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      // Update the main dot position
      posX.set(x);
      posY.set(y);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      // If we are NOT locking onto an active morphed target, follow freely
      if (!isHoveredRef.current) {
        rawX.set(x);
        rawY.set(y);
        rawWidth.set(32);
        rawHeight.set(32);
        rawRadius.set(16);
      }
    };

    // B. Custom targeted handlers dispatched from interactive components
    const handleHoverEnter = (e: Event) => {
      const customEvent = e as CustomEvent<{
        rect: DOMRect;
        type: "link" | "embed" | "input";
        borderRadius: string;
        clientX: number;
        clientY: number;
      }>;
      const { rect, borderRadius, type } = customEvent.detail;

      setHoverType(type);
      activeRectRef.current = rect;
      isHoveredRef.current = true;

      // Morph outer box to frame target completely with uniform 24px total padding (12px on each side)
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      rawX.set(cx);
      rawY.set(cy);
      rawWidth.set(rect.width + 24);
      rawHeight.set(rect.height + 24);

      // Border radius conversion to match outline perfectly parallel
      let rRadius = 16;
      const parsed = parseFloat(borderRadius);
      if (borderRadius.includes("%") || borderRadius.includes("50%")) {
        rRadius = (rect.height + 24) / 2;
      } else if (!isNaN(parsed)) {
        if (parsed > rect.height / 2) {
          rRadius = (rect.height + 24) / 2;
        } else {
          rRadius = parsed + 12; // Parallel padding of 12px added to element's radius
        }
      } else {
        rRadius = 16;
      }
      rawRadius.set(rRadius);
    };

    const handleHoverLeave = () => {
      setHoverType(null);
      activeRectRef.current = null;
      isHoveredRef.current = false;

      // Reset immediately to standard 32x32 circle
      rawWidth.set(32);
      rawHeight.set(32);
      rawRadius.set(16);
    };

    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    const handleMouseEnter = () => {
      visibleRef.current = true;
      setVisible(true);
    };

    window.addEventListener("mousemove", handleGlobalMouseMove, { passive: true });
    window.addEventListener("cursor-hover-enter", handleHoverEnter);
    window.addEventListener("cursor-hover-leave", handleHoverLeave);

    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.removeEventListener("mousemove", handleGlobalMouseMove);
      window.removeEventListener("cursor-hover-enter", handleHoverEnter);
      window.removeEventListener("cursor-hover-leave", handleHoverLeave);

      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [posX, posY, rawX, rawY, rawWidth, rawHeight, rawRadius]);

  if (!visible) return null;

  return (
    <div
      id="custom-cursor-layer"
      className="pointer-events-none fixed inset-0 z-[9999] hidden md:block select-none"
      style={{ pointerEvents: "none" }}
    >
      {/* 1. Outer magnetic morphing halo outline (Becomes translucent white with white glow on link, completely invisible on input text field) */}
      <motion.div
        style={{
          x: springX,
          y: springY,
          width: widthStr,
          height: heightStr,
          borderRadius: radiusStr,
          translateX: "-50%",
          translateY: "-50%",
          pointerEvents: "none",
          position: "absolute",
        }}
        animate={{
          opacity: hoverType === "input" ? 0 : 1,
          borderColor: hoverType === "link" || hoverType === "embed" ? "rgba(255, 255, 255, 0.75)" : "rgba(255, 255, 255, 0.5)",
          scale: hoverType === "link" || hoverType === "embed" ? 1.05 : 1,
          boxShadow: hoverType === "link" || hoverType === "embed" ? "0px 0px 8px rgba(255, 255, 255, 0.2)" : "none",
        }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        className="absolute border-[1.5px] pointer-events-none"
      />

      {/* 2. Immediate responsive organic central core dot (Morphs into a text caret line for input, or an expanded white glowing sphere for links) */}
      <motion.div
        style={{
          x: posX,
          y: posY,
          translateX: "-50%",
          translateY: "-50%",
          pointerEvents: "none",
        }}
        animate={
          hoverType === "input"
            ? {
                width: 3,
                height: 22,
                borderRadius: "3px",
                backgroundColor: "#34d399", // emerald-400
                boxShadow: "0px 0px 10px rgba(52, 211, 153, 0.9)",
              }
            : hoverType === "link" || hoverType === "embed"
            ? {
                width: 14,
                height: 14,
                borderRadius: "50%",
                backgroundColor: "rgba(255, 255, 255, 0.15)",
                border: "1px solid rgba(255, 255, 255, 0.9)",
                boxShadow: "0px 0px 14px rgba(255, 255, 255, 0.75)",
              }
            : {
                width: 6,
                height: 6,
                borderRadius: "50%",
                backgroundColor: "#ffffff",
                boxShadow: "0px 0px 4px rgba(255, 255, 255, 0.5)",
              }
        }
        transition={{ type: "spring", stiffness: 450, damping: 28 }}
        className="absolute z-[10000]"
      />
    </div>
  );
}
