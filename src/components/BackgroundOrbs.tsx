import { useEffect, useState } from "react";

export default function BackgroundOrbs() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div
      id="aurora-borealis-root"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black"
      style={{ background: "#000000" }}
    >
      {/* Subtle overlay noise-grid layout for screen texture */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />

      {/* Deep shadowy gradient multipliers to prevent branding/text clash */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black pointer-events-none" />
    </div>
  );
}
