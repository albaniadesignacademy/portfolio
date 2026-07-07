import { useEffect, useRef } from "react";

interface ContactMeshProps {
  isHovered: boolean;
  isFocused: boolean;
  pulseTrigger: number;
}

export default function ContactMesh({ isHovered, isFocused, pulseTrigger }: ContactMeshProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Keep state values in refs to prevent animation reset when component re-renders
  const isHoveredRef = useRef(isHovered);
  const isFocusedRef = useRef(isFocused);
  const pulseStrengthRef = useRef(0);

  // Synchronize state values to refs on change
  useEffect(() => {
    isHoveredRef.current = isHovered;
  }, [isHovered]);

  useEffect(() => {
    isFocusedRef.current = isFocused;
  }, [isFocused]);

  useEffect(() => {
    // Whenever pulseTrigger increments, set the pulse strength to 1.0 (typing or clicking)
    if (pulseTrigger > 0) {
      pulseStrengthRef.current = 1.0;
    }
  }, [pulseTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let width = 0;
    let height = 0;

    const handleResize = () => {
      const rect = parent.getBoundingClientRect();
      width = rect.width;
      height = rect.height;

      // Cap DPR to 1.0 for a massive 4x-9x reduction in pixel fill-rate calculation, preventing lag on high-DPI screens
      const dpr = 1.0;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(parent);
    handleResize();

    let animFrameId: number;
    let t = Math.random() * 100; // Random starting point so it doesn't always start the same

    const animate = () => {
      // Uninterrupted clock ticker
      t += 0.008;

      ctx.clearRect(0, 0, width, height);

      // Decay pulse strength smoothly inside the frame callback - no React state updates needed!
      if (pulseStrengthRef.current > 0) {
        pulseStrengthRef.current -= 0.015; // Smooth decay
        if (pulseStrengthRef.current < 0) {
          pulseStrengthRef.current = 0;
        }
      }

      // Compute visual intensity from hover, focus, and pulse states
      const baseIntensity = isFocusedRef.current ? 0.95 : (isHoveredRef.current ? 0.75 : 0.55);
      // Typing pulse adds a gorgeous extra boost of brightness
      const intensity = Math.min(1.0, baseIntensity + pulseStrengthRef.current * 0.45);

      const centerY = height / 2;

      // 3 distinct wavy strands
      // 1. Forest Green (#0b3d0b)
      // 2. Aurora Bright (#1f8a1f)
      // 3. Aurora Cyan (#115e59)
      const strands = [
        {
          color: { r: 11, g: 61, b: 11 }, // Forest Green
          amplitude: 45,
          freqX: 0.003,
          speed: 1.2,
          offsetY: -15,
          phase: 0,
        },
        {
          color: { r: 31, g: 138, b: 31 }, // Aurora Bright
          amplitude: 40,
          freqX: 0.004,
          speed: -0.9,
          offsetY: 5,
          phase: Math.PI / 3,
        },
        {
          color: { r: 17, g: 94, b: 89 }, // Aurora Cyan
          amplitude: 50,
          freqX: 0.0025,
          speed: 0.7,
          offsetY: 20,
          phase: (Math.PI * 2) / 3,
        },
      ];

      // Draw each strand
      strands.forEach((strand) => {
        ctx.beginPath();

        // Wave path generation
        const step = 6;
        for (let x = 0; x <= width; x += step) {
          const wave1 = Math.sin(x * strand.freqX + t * strand.speed + strand.phase) * strand.amplitude;
          const wave2 = Math.cos(x * (strand.freqX * 2.2) - t * (strand.speed * 0.6) + strand.phase) * (strand.amplitude * 0.3);
          const y = centerY + strand.offsetY + wave1 + wave2;

          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        const rgb = `${strand.color.r}, ${strand.color.g}, ${strand.color.b}`;

        // Use "lighter" composite operation to multiply intersecting light passes into white-hot cores
        ctx.globalCompositeOperation = "lighter";

        // Pass 1: Highly optimized medium-wide ambient bloom (smaller blur radius is 10x-20x faster than wide blurs)
        ctx.shadowColor = `rgb(${rgb})`;
        ctx.shadowBlur = 18;
        ctx.strokeStyle = `rgba(${rgb}, ${intensity * 0.45})`;
        ctx.lineWidth = 8;
        ctx.stroke();

        // Pass 2: High density radiant core
        ctx.shadowBlur = 8;
        ctx.strokeStyle = `rgba(${rgb}, ${intensity * 0.85})`;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Pass 3: White-Hot Laser Filament Core
        ctx.shadowBlur = 3;
        ctx.shadowColor = `rgb(${rgb})`;
        ctx.strokeStyle = `rgba(255, 255, 255, ${intensity * 0.95})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Reset shadow to prevent bleeding or rendering overhead
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
      });

      animFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId);
      resizeObserver.disconnect();
    };
  }, []); // Run EXACTLY ONCE on mount so the timeline is completely uninterrupted!

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
      style={{
        pointerEvents: "none",
        imageRendering: "pixelated",
        willChange: "transform",
        transform: "translate3d(0, 0, 0)",
      }}
    />
  );
}
