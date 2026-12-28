import React, { useEffect, useRef, useState } from 'react';

interface FpsOverlayProps {
  visible: boolean;
}

export const FpsOverlay: React.FC<FpsOverlayProps> = ({ visible }) => {
  const [fps, setFps] = useState(60);
  const framesRef = useRef(0);
  const lastRef = useRef(performance.now());

  useEffect(() => {
    if (!visible) return;
    let rafId = 0;

    const tick = (now: number) => {
      framesRef.current += 1;
      const elapsed = now - lastRef.current;
      if (elapsed >= 500) {
        setFps(Math.round((framesRef.current * 1000) / elapsed));
        framesRef.current = 0;
        lastRef.current = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed top-20 right-4 z-[75] pointer-events-none select-none px-3 py-1.5 rounded-lg bg-[#0d0b0e]/90 border border-rose-500/50 backdrop-blur-md shadow-lg">
      <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
        <span className="text-lg font-bold text-rose-400 leading-none">{fps}</span>
        <span className="text-[11px] font-medium text-zinc-300">FPS</span>
      </div>
    </div>
  );
};
