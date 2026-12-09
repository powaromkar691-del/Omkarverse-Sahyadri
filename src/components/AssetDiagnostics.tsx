"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { EXPERIENCE_ASSETS } from "@/experience/assets/manifest";

function useFrameRate(enabled: boolean) {
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let start = 0;
    let request = 0;
    let active = true;

    const sample = (now: number) => {
      if (!active) return;
      frame += 1;
      if (!start) start = now;
      if (now - start >= 1000) {
        setFps(Math.round((frame * 1000) / (now - start)));
        frame = 0;
        start = now;
      }
      request = window.requestAnimationFrame(sample);
    };

    request = window.requestAnimationFrame(sample);
    return () => {
      active = false;
      window.cancelAnimationFrame(request);
    };
  }, [enabled]);

  return fps;
}

/** Opt-in runtime diagnostics: append ?diagnostics=1 to the URL. */
export default function AssetDiagnostics() {
  const [enabled, setEnabled] = useState(false);
  const { active, progress, loaded, total, item, errors } = useProgress();
  const fps = useFrameRate(enabled);

  useEffect(() => {
    setEnabled(new URLSearchParams(window.location.search).get("diagnostics") === "1");
  }, []);

  if (!enabled) return null;

  const ready = EXPERIENCE_ASSETS.filter((asset) => asset.status === "ready").length;
  const planned = EXPERIENCE_ASSETS.length - ready;

  return (
    <aside aria-label="Experience diagnostics" className="pointer-events-none absolute left-4 top-24 z-40 w-[min(21rem,calc(100vw-2rem))] rounded-xl border border-[#e9ddc7]/20 bg-[#101915]/90 p-4 font-mono text-[10px] text-[#e9ddc7] shadow-2xl backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between text-[9px] uppercase tracking-[.2em] text-[#e87522]">
        <span>Experience telemetry</span>
        <span>{active ? "Loading" : "Idle"}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><div className="text-[#e9ddc7]/45">Frame rate</div><strong className="text-lg">{fps === null ? "—" : fps} <small className="text-[9px] font-normal">FPS</small></strong></div>
        <div><div className="text-[#e9ddc7]/45">GLB assets</div><strong className="text-lg">{ready}<small className="text-[9px] font-normal"> ready / {planned} planned</small></strong></div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[#e9ddc7]/65"><span>Network assets</span><span>{loaded}/{total}</span></div>
      <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[#e87522] transition-[width] duration-300" style={{ width: `${active ? progress : 100}%` }} /></div>
      <div className="mt-2 truncate text-[#e9ddc7]/45" title={item}>{item || "No model requests in progress"}</div>
      <div className="mt-2 text-[#e9ddc7]/55">{errors.length ? `${errors.length} asset load error(s)` : "No loader errors reported"}</div>
      <div className="mt-3 border-t border-white/10 pt-2 text-[9px] leading-relaxed text-[#e9ddc7]/40">Diagnostics are opt-in and do not affect normal visitors. FPS is a rolling one-second estimate.</div>
    </aside>
  );
}
