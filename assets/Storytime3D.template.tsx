import React from "react";
import { AbsoluteFill, Easing, Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { measureText } from "@remotion/layout-utils";
import data from "./proyecto-data.json";

// Plantilla de ejemplo: adapta textos, tiempos y ajustes por clip a tu historia. Clips de Veo 3.1 y Seedance 1.5, voces ElevenLabs, música propia.
// Los datos (tiempos de voces y subtítulos) salen de edit/proyecto/montaje/build_audio.py
const { fontFamily } = loadFont("normal", { weights: ["800", "900"], subsets: ["latin", "latin-ext"] });

export const H3D_FPS = data.fps as number;
export const H3D_FRAMES = data.totalFrames as number;
const HOLD_F = 72;
const GOLD = "#FFD34D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (f: number, a: number, b: number, from = 0, to = 1, easing = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing });
const pop = (f: number, a: number, d = 7) => ramp(f, a, a + d, 0, 1, Easing.out(Easing.back(1.8)));
const sec = (s: number) => Math.round(s * H3D_FPS);

type Kind = "veo" | "seed";
const KIND: Record<string, Kind> = { C1: "veo", C2: "veo", C7: "veo", C3: "seed", C4: "seed", C5: "seed", C6: "seed", C8: "seed", C9: "seed" };
const VIDEO_FRAMES: Record<string, number> = { C1: 190, C2: 190, C3: 192, C4: 192, C5: 192, C6: 192, C7: 190, C8: 192, C9: 192 };
const OFFSETS = data.offsets as Record<string, number>;

/* ───────────── vídeo de cada clip ───────────── */
const baseBox = (kind: Kind) =>
  kind === "veo"
    ? { w: 1080, h: 1920, l: 0, t: 0 }
    // Seedance trae una marca de agua arriba a la izquierda: se recortan 52 px de arriba (y los lados que haga falta)
    : { w: 1122, h: 1996, l: -21, t: -76 };

const ClipVideo: React.FC<{ id: string; frames: number; frozen?: boolean }> = ({ id, frames, frozen }) => {
  const f = useCurrentFrame();
  const kind = KIND[id];
  const b = baseBox(kind);
  const z = 1 + 0.045 * (frozen ? 1 : f / frames);
  let box = { width: b.w, height: b.h, left: b.l, top: b.t };
  let zoom = z;
  // C2: el Leo pequeño del fondo aparece de 1,0 a 2,6 s → encuadre cerrado sobre el mentor de 0,8 a 3,0 s
  if (id === "C2" && f >= sec(0.8) && f < sec(3.0)) {
    box = { width: 1944, height: 3456, left: 0, top: -405 };
    zoom = 1 + 0.03 * ramp(f, sec(0.8), sec(3.0), 0, 1, Easing.linear);
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: id === "C2" && f >= sec(0.8) && f < sec(3.0) ? "20% 35%" : "50% 55%" }}>
        <OffthreadVideo
          src={staticFile(`proyecto/${id}.mp4`)}
          muted
          style={{ position: "absolute", ...box, filter: kind === "seed" ? "contrast(1.03) saturate(0.97)" : "contrast(1.03) saturate(1.03)" }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── subtítulos ───────────── */
type W = { w: string; s: number; e: number; who: string };
type Chunk = { words: W[]; s: number; e: number };
const strip = (w: string) => w.replace(/[¿?¡!,.]/g, "");
const ACCENT = new Set(["CUARENTA", "TRESCIENTOS", "DOSCIENTOS", "SESENTA", "EUROS", "PROVEEDORES", "LEGALES"]);

const buildChunks = (): Chunk[] => {
  const out: Chunk[] = [];
  for (const line of data.subs as { id: string; words: W[] }[]) {
    let cur: W[] = [];
    const flush = () => {
      if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
      cur = [];
    };
    for (const w of line.words) {
      const len = [...cur, w].map((x) => x.w).join(" ").length;
      if (cur.length >= 3 || len > 18) flush();
      cur.push(w);
      if (w.w.endsWith("?") || w.w.endsWith("EUROS")) flush();
    }
    flush();
  }
  // cada bloque dura hasta el siguiente (si va seguido) o 0,15 s tras su última palabra
  for (let i = 0; i < out.length; i++) {
    const nxt = out[i + 1];
    const hard = out[i].e + 0.15;
    out[i].e = nxt && nxt.s - out[i].e < 0.3 && nxt.s > out[i].s ? Math.max(nxt.s, out[i].s + 0.2) : hard;
  }
  return out;
};
const CHUNKS = buildChunks();

const Subs: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / H3D_FPS;
  const c = CHUNKS.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const local = f - Math.round(c.s * H3D_FPS);
  const sc = ramp(local, 0, 4, 0.9, 1);
  const op = ramp(local, 0, 3);
  const text = c.words.map((w) => w.w).join(" ");
  const fs = text.length > 15 ? 76 : 88;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute", top: 1380, width: 980, textAlign: "center", fontFamily, fontWeight: 800, fontSize: fs, lineHeight: 1.08,
          opacity: op, transform: `scale(${sc})`, letterSpacing: 1,
          textShadow: "0 4px 0 rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.85), 0 8px 26px rgba(0,0,0,.6)",
        }}
      >
        {c.words.map((w, i) => (
          <span key={i} style={{ color: ACCENT.has(strip(w.w)) ? GOLD : "#fff", marginRight: i < c.words.length - 1 ? 18 : 0 }}>{w.w}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── gráficos ───────────── */
const fitSize = (text: string, weight: "800" | "900", max: number, width: number) => {
  let size = max;
  while (size > 30 && measureText({ text, fontFamily, fontWeight: weight, fontSize: size }).width > width) size -= 4;
  return size;
};

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const a = pop(f, sec(0.15), 9);
  const out = ramp(f, sec(2.6), sec(3.0), 1, 0);
  const l1 = "DE HUMILLADO", l2 = "A EMPRENDEDOR";
  const s1 = fitSize(l1, "900", 128, 940), s2 = fitSize(l2, "900", 128, 940);
  const sh = "0 6px 0 rgba(0,0,0,.6), 0 0 30px rgba(0,0,0,.8)";
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: out }}>
      <div style={{ position: "absolute", top: 250, textAlign: "center", fontFamily, fontWeight: 900, lineHeight: 1.0, transform: `scale(${0.7 + 0.3 * a})`, opacity: a }}>
        <div style={{ fontSize: s1, color: "#fff", textShadow: sh }}>{l1}</div>
        <div style={{ fontSize: s2, color: GOLD, textShadow: sh }}>{l2}</div>
      </div>
    </AbsoluteFill>
  );
};

const AiTag: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    <div style={{ position: "absolute", top: 96, fontFamily, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: "rgba(255,255,255,.92)", background: "rgba(0,0,0,.45)", padding: "8px 24px", borderRadius: 40 }}>
      HECHO CON IA
    </div>
  </AbsoluteFill>
);

const DayCards: React.FC = () => {
  const f = useCurrentFrame(); // relativo al inicio de C5
  const cards: [number, number, string][] = [[0, 1.5, "DÍA 1"], [1.5, 2.6, "DÍA 2"], [2.6, 4.4, "DÍA 3"], [4.4, 6.0, "DÍA 4–11"], [6.0, 8.0, "DÍA 12"]];
  const cur = cards.find(([a, b]) => f >= sec(a) && f < sec(b));
  const notifs = [2.85, 3.25, 3.65];
  return (
    <AbsoluteFill>
      {cur && (() => {
        const [a, b, label] = cur;
        const l = f - sec(a);
        const sc = ramp(l, 0, 7, 0.6, 1, Easing.out(Easing.back(1.8)));
        const out = ramp(f, sec(b) - 3, sec(b), 1, 0);
        return (
          <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: ramp(l, 0, 3) * out, transform: `scale(${sc})` }}>
            <div style={{ fontFamily, fontWeight: 900, fontSize: 112, color: "#fff", background: "rgba(10,10,16,.62)", padding: "10px 52px 16px", borderRadius: 34, border: "3px solid rgba(255,255,255,.55)", textShadow: "0 4px 0 rgba(0,0,0,.5)", boxShadow: "0 12px 40px rgba(0,0,0,.45)" }}>
              {label}
            </div>
          </div>
        );
      })()}
      {notifs.map((n, i) => {
        const l = f - sec(n);
        if (l < 0 || f > sec(4.4)) return null;
        const x = ramp(l, 0, 8, 520, 0, Easing.out(Easing.back(1.4)));
        return (
          <div key={i} style={{ position: "absolute", top: 400 + i * 128, right: 40, transform: `translateX(${x}px)`, display: "flex", alignItems: "center", gap: 22, background: "rgba(255,255,255,.94)", borderRadius: 30, padding: "20px 34px", boxShadow: "0 12px 36px rgba(0,0,0,.4)" }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, background: "#27B36A" }} />
            <div style={{ fontFamily, fontWeight: 800, fontSize: 38, color: "#14141B" }}>NUEVO PEDIDO</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Price: React.FC<{ label: string; from: number; to: number; color?: string; top?: number }> = ({ label, from, to, color = "#fff", top = 230 }) => {
  const f = useCurrentFrame();
  const t = f / H3D_FPS;
  if (t < from || t > to) return null;
  const l = f - Math.round(from * H3D_FPS);
  const sc = ramp(l, 0, 8, 0.4, 1, Easing.out(Easing.back(2)));
  const op = ramp(l, 0, 3) * ramp(t, to - 0.15, to, 1, 0);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, fontFamily, fontWeight: 900, fontSize: 230, color, transform: `scale(${sc})`, opacity: op, textShadow: "0 8px 0 rgba(0,0,0,.6), 0 0 40px rgba(0,0,0,.8)" }}>{label}</div>
    </AbsoluteFill>
  );
};

const Ending: React.FC = () => {
  const f = useCurrentFrame(); // relativo al inicio de C9
  const sh = "0 5px 0 rgba(0,0,0,.6), 0 0 30px rgba(0,0,0,.7)";
  const T1 = sec(1.8), T2 = sec(3.8), T3 = sec(5.8);
  const box: React.CSSProperties = { position: "absolute", left: 60, right: 60, top: 1230, height: 460, display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "center", fontFamily, fontWeight: 900, lineHeight: 1.05 };
  const sp = fitSize("PROVEEDOR", "900", 150, 940);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, bottom: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,.78) 35%)", opacity: ramp(f, T1 - 6, T1 + 6) }} />
      {f >= T1 && f < T2 && (
        <div style={{ ...box, fontSize: 96, color: "#fff", textShadow: sh, transform: `scale(${0.85 + 0.15 * pop(f, T1, 8)})`, opacity: pop(f, T1, 8) }}>
          <div>NO NECESITAS</div><div>PARECER RICO</div>
        </div>
      )}
      {f >= T2 && f < T3 && (
        <div style={{ ...box, fontSize: 96, color: "#fff", textShadow: sh, transform: `scale(${0.85 + 0.15 * pop(f, T2, 8)})`, opacity: pop(f, T2, 8) }}>
          <div>NECESITAS</div><div>APRENDER A</div><div>GENERAR DINERO</div>
        </div>
      )}
      {f >= T3 && (
        <div style={{ ...box, textShadow: sh, transform: `scale(${0.85 + 0.15 * pop(f, T3, 8)})`, opacity: pop(f, T3, 8) }}>
          <div style={{ fontSize: 130, color: "#fff" }}>COMENTA</div>
          <div style={{ fontSize: sp, color: GOLD }}>PROVEEDOR</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── composición ───────────── */
export const Storytime3D: React.FC = () => {
  const f = useCurrentFrame();
  const m = data.marks as Record<string, number>;
  const clips = data.clips as { id: string; frames: number; start: number }[];
  const c6End = OFFSETS["C7"];
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily }}>
      {clips.map((c) => {
        const from = Math.round(c.start * H3D_FPS);
        const vf = VIDEO_FRAMES[c.id];
        return (
          <React.Fragment key={c.id}>
            <Sequence from={from} durationInFrames={vf}>
              <ClipVideo id={c.id} frames={vf} />
            </Sequence>
            {c.frames > vf && (
              <Sequence from={from + vf} durationInFrames={c.frames - vf}>
                <Freeze frame={vf - 1}><ClipVideo id={c.id} frames={vf} frozen /></Freeze>
              </Sequence>
            )}
          </React.Fragment>
        );
      })}
      <Sequence from={Math.round(OFFSETS["C9"] * H3D_FPS) + VIDEO_FRAMES["C9"]} durationInFrames={HOLD_F}>
        <Freeze frame={VIDEO_FRAMES["C9"] - 1}><ClipVideo id="C9" frames={VIDEO_FRAMES["C9"]} frozen /></Freeze>
      </Sequence>
      {/* viñeta suave */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.28) 100%)" }} />
      <Sequence from={Math.round(OFFSETS["C5"] * H3D_FPS)} durationInFrames={VIDEO_FRAMES["C5"]}><DayCards /></Sequence>
      <Price label="40 €" from={m["E5-3_leo:CUARENTA"]} to={c6End + 0.0} color={GOLD} />
      <Price label="300 €" from={m["E5-4_marcos:TRESCIENTOS"]} to={m["E5-4_marcos:TRESCIENTOS"] + 1.5} color="#fff" />
      <Price label="260 €" from={m["E5-5_leo:DOSCIENTOS"]} to={OFFSETS["C8"] + 0.0} color={GOLD} />
      <Subs />
      <Sequence from={Math.round(OFFSETS["C9"] * H3D_FPS)}><Ending /></Sequence>
      {/* cierre a negro */}
      <AbsoluteFill style={{ background: "#000", opacity: ramp(f, H3D_FRAMES - 14, H3D_FRAMES, 0, 1, Easing.linear) }} />
    </AbsoluteFill>
  );
};
