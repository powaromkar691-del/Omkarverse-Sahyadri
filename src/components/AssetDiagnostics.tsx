"use client";

import { useCallback, useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { EXPERIENCE_ASSETS } from "@/experience/assets/manifest";

type RendererStats = {
  fps: number;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
};

function RendererTelemetry({ onSample }: { onSample: (stats: RendererStats) => void }) {
  const { gl } = useThree();
  let elapsed = 0;
  let frames = 0;

  useFrame((_, delta) => {
    gl.info.autoReset = false;
    elapsed += Math.min(delta, .1);
    frames += 1;
    if (elapsed < 1.5) return;
    const info = gl.info;
    onSample({
      fps: Math.round(frames / elapsed),
      calls: Math.round(info.render.calls / frames),
      triangles: Math.round(info.render.triangles / frames),
      geometries: info.memory.geometries,
      textures: info.memory.textures
    });
    info.reset();
    elapsed = 0;
    frames = 0;
  });

  useEffect(() => () => { gl.info.autoReset = true; }, [gl]);
  return null;
}

/** Opt-in runtime diagnostics: append ?diagnostics=1 to the URL. */
export default function AssetDiagnostics() {
  const [enabled, setEnabled] = useState(false);
  const [stats, setStats] = useState<RendererStats | null>(null);
  const { active, progress, loaded, total, item, errors } = useProgress();
  const onSample = useCallback((next: RendererStats) => setStats(next), []);

  useEffect(() => {
    setEnabled(new URLSearchParams(window.location.search).get("diagnostics") === "1");
  }, []);

  if (!enabled) return null;

  const ready = EXPERIENCE_ASSETS.filter((asset) => asset.status === "ready").length;
  const planned = EXPERIENCE_ASSETS.length - ready;

  return (
    <>
      <aside aria-label="Experience diagnostics" className="pointer-events-none absolute left-4 top-24 z-40 w-[min(21rem,calc(100vw-2rem))] rounded-xl border border-[#e9ddc7]/20 bg-[#101915]/90 p-4 font-mono text-[10px] text-[#e9ddc7] shadow-2xl backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between text-[9px] uppercase tracking-[.2em] text-[#e87522]">
          <span>Experience telemetry</span><span>{active ? "Loading" : "Idle"}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><div className="text-[#e9ddc7]/45">Scene frame rate</div><strong className="text-lg">{stats?.fps ?? "—"} <small className="text-[9px] font-normal">FPS</small></strong></div>
          <div><div className="text-[#e9ddc7]/45">GLB assets</div><strong className="text-lg">{ready}<small className="text-[9px] font-normal"> ready / {planned} planned</small></strong></div>
          <div><div className="text-[#e9ddc7]/45">Draw calls / frame</div><strong className="text-base">{stats?.calls ?? "—"}</strong></div>
          <div><div className="text-[#e9ddc7]/45">Triangles / frame</div><strong className="text-base">{stats ? stats.triangles.toLocaleString() : "—"}</strong></div>
          <div><div className="text-[#e9ddc7]/45">Geometries</div><strong className="text-base">{stats?.geometries ?? "—"}</strong></div>
          <div><div className="text-[#e9ddc7]/45">Textures</div><strong className="text-base">{stats?.textures ?? "—"}</strong></div>
        </div>
        <div className="mt-3 flex items-center justify-between text-[#e9ddc7]/65"><span>Network assets</span><span>{loaded}/{total}</span></div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[#e87522] transition-[width] duration-300" style={{ width: `${active ? progress : 100}%` }} /></div>
        <div className="mt-2 truncate text-[#e9ddc7]/45" title={item}>{item || "No model requests in progress"}</div>
        <div className="mt-2 text-[#e9ddc7]/55">{errors.length ? `${errors.length} asset load error(s)` : "No loader errors reported"}</div>
        <div className="mt-3 border-t border-white/10 pt-2 text-[9px] leading-relaxed text-[#e9ddc7]/40">Renderer counters are averaged over each sample window. Geometry and texture counts are resource counts, not GPU VRAM usage.</div>
      </aside>
      <RendererTelemetry onSample={onSample} />
    </>
  );
}
