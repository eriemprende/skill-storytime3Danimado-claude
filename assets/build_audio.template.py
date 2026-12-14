"""Audio y datos del montaje de un storytime 3D (plantilla: adapta CLIPS, LINES y efectos a tu historia).
Uso: python build_audio.py   (desde edit/proyecto/montaje)
Produce: lineas/*.wav, voces.wav, sfx.wav, audio_master.wav (sin música) y ../../../reels/src/proyecto-data.json
"""
import json, os, subprocess, re, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
VOICES = os.path.join(HERE, "..", "voces")
SFX = os.path.abspath(os.path.join(HERE, "..", "..", "..", "estilos", "panel-coral", "sfx"))
LIB = os.path.expanduser("~/.claude/skills/media-use/audio/assets/sfx")
SR = 48000
FPS = 24
os.makedirs("lineas", exist_ok=True)

# ---------- línea de tiempo (en fotogramas a 24 fps) ----------
CLIPS = [("C1", 190), ("C2", 190), ("C3", 192), ("C4", 192), ("C5", 192), ("C6", 199), ("C7", 190), ("C8", 192), ("C9", 192)]
HOLD = 72
OFF = {}
acc = 0
for cid, n in CLIPS:
    OFF[cid] = acc / FPS
    acc += n
END_CLIPS = acc / FPS
TOTAL = (acc + HOLD) / FPS


def ff(args, **kw):
    r = subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, capture_output=True, **kw)
    if r.returncode:
        raise RuntimeError(r.stderr.decode(errors="replace"))
    return r


def load(path):
    r = ff(["-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def save_wav(path, x, ch=1):
    x = np.clip(x, -1, 1)
    d = (x * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())


# ---------- líneas: (archivo, clip, inicio en el clip, factor de velocidad, quién, texto subtítulo) ----------
LINES = [
    ("E1-2_marcos", "C1", 0.70, 1.0, "marcos", "JAJAJA ¿EN SERIO VAS VESTIDO ASÍ? ¿NO TIENES DINERO PARA COMPRARTE ROPA DECENTE?"),
    ("E1-3_leo", "C1", 6.45, 1.08, "leo", "DÉJAME EN PAZ"),
    ("E2-2_mentor", "C2", 1.75, 1.0, "mentor", "¿QUÉ TE PASA HERMANO?"),
    ("E2-3_leo", "C2", 4.30, 1.08, "leo", "SE RÍEN DE MÍ PORQUE NO TENGO DINERO PARA COMPRARME ROPA BUENA"),
    ("E2-4_mentor", "C3", 0.95, 1.0, "mentor", "¿Y SI TE DIJERA QUE PUEDES VESTIR BIEN SIN GASTARTE UNA FORTUNA?"),
    ("E3-2_mentor", "C3", 5.15, 1.15, "mentor", "PRIMERO TIENES QUE INVESTIGAR QUÉ PRODUCTOS SE VENDEN MÁS"),
    ("E3-4_mentor", "C4", 0.15, 1.06, "mentor", "NO COMPRES POR COMPRAR ESTUDIA LA DEMANDA CALCULA TUS GASTOS TRABAJA CON PROVEEDORES LEGALES Y EMPIEZA POCO A POCO"),
    ("E3-3_mentor_off", "C5", 0.40, 1.0, "mentor", "COMPRA ALGUNAS PRENDAS PARA TI Y CALCULA CUÁNTO PUEDES GANAR REVENDIENDO EL STOCK RESTANTE"),
    ("E5-2_marcos", "C6", 2.90, 1.15, "marcos", "JAJAJA ¿Y ESA CAMISETA? ¿CUÁNTO TE HA COSTADO UN BILLETE DE CINCO?"),
    ("E5-3_leo", "C6", 6.70, 1.10, "leo", "CUARENTA EUROS HERMANO"),
    ("E5-4_marcos", "C7", 0.00, 1.0, "marcos", "¿CUARENTA? JAJAJA A MÍ ME HAN COSTADO TRESCIENTOS"),
    ("E5-5_leo", "C7", 3.75, 1.14, "leo", "PERFECTO YO ME QUEDO CON LOS DOSCIENTOS SESENTA DE DIFERENCIA Y LOS REINVIERTO"),
    ("E6-2_marcos", "C8", 0.45, 1.0, "marcos", "OYE PERDONA ¿DÓNDE PUEDO ENCONTRAR ESOS PROVEEDORES?"),
    ("E6-4_leo_risa", "C8", 6.20, 1.0, "leo", "JAJAJA"),
    ("E6-4_mentor_risa", "C8", 6.35, 1.0, "mentor", None),
]
GAIN = {"marcos": 0, "leo": 0, "mentor": 0}

voice_mix = np.zeros(int(TOTAL * SR) + SR, dtype=np.float32)
subs = []
marks = {}
for fid, cid, st, fac, who, text in LINES:
    src = os.path.join(VOICES, fid + ".mp3")
    out = os.path.join("lineas", fid + ".wav")
    filt = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,"
            "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
            "highpass=f=70,")
    if fac != 1.0:
        filt += f"atempo={fac},"
    filt += "loudnorm=I=-17:TP=-3:LRA=7"
    ff(["-i", src, "-af", filt, "-ar", str(SR), "-ac", "1", out])
    x = load(out)
    dur = len(x) / SR
    t0 = OFF[cid] + st
    i0 = int(t0 * SR)
    voice_mix[i0:i0 + len(x)] += x
    print(f"{fid:18s} {cid} start {t0:7.2f}  dur {dur:4.2f}  end {t0+dur:7.2f}  (clip end {OFF[cid]+dict(CLIPS)[cid]/FPS:.2f})")
    if text:
        words = text.split()
        weights = np.array([len(re.sub(r"[¿?]", "", w)) + 1.5 for w in words], dtype=float)
        cum = np.concatenate([[0], np.cumsum(weights)]) / weights.sum()
        ws = []
        for k, w in enumerate(words):
            ws.append({"w": w, "s": round(t0 + cum[k] * dur, 3), "e": round(t0 + cum[k + 1] * dur, 3), "who": who})
        subs.append({"id": fid, "who": who, "words": ws})
        low = [w["w"] for w in ws]
        for key in ("CUARENTA", "TRESCIENTOS", "DOSCIENTOS"):
            for w in ws:
                if re.sub(r"[¿?]", "", w["w"]) == key:
                    marks[f"{fid}:{key}"] = w["s"]
        if fid == "E5-5_leo":
            marks["E5-5:end"] = round(t0 + dur, 3)
        if fid == "E5-3_leo":
            marks["E5-3:end"] = round(t0 + dur, 3)
        if fid == "E5-4_marcos":
            marks["E5-4:end"] = round(t0 + dur, 3)

save_wav("voces.wav", voice_mix[: int(TOTAL * SR)] * 0.8)

# ---------- efectos de sonido ----------
def sfx_file(name):
    p = os.path.join(SFX, name + ".wav")
    if os.path.exists(p):
        return p
    out = os.path.join("lineas", "_sfx_" + name + ".wav")
    if not os.path.exists(out):
        ff(["-i", os.path.join(LIB, name + ".mp3"), "-af",
            "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-20:TP=-6", "-ar", str(SR), "-ac", "1", out])
    return out


def g(cid, t):
    return OFF[cid] + t


EV = []  # (nombre, tiempo, volumen)
for cid, v in (("C2", .22), ("C3", .22), ("C4", .2), ("C5", .22), ("C8", .2), ("C9", .2)):
    EV.append(("whoosh-short", OFF[cid] - 0.05, v))
EV += [("whoosh-cinematic", OFF["C6"] - 0.35, 0.35), ("impact-bass-2", OFF["C6"] + 0.02, 0.5)]
# tarjetas de día
for t, v in ((0.05, .3), (1.5, .3), (2.6, .3), (4.4, .3)):
    EV.append(("pop", g("C5", t), v))
for t in (2.85, 3.25, 3.65):
    EV.append(("notification", g("C5", t), 0.2))
EV += [("impact-bass-1", g("C5", 6.0), 0.35), ("pop", g("C5", 6.0), 0.3), ("riser", g("C5", 5.6), 0.3)]
# precios
m = marks
EV += [("pop", m["E5-3_leo:CUARENTA"], 0.3), ("ping", m["E5-3_leo:CUARENTA"] + 0.05, 0.18),
       ("pop", m["E5-4_marcos:TRESCIENTOS"], 0.3), ("error", m["E5-4_marcos:TRESCIENTOS"] + 0.1, 0.12),
       ("pop", m["E5-5_leo:DOSCIENTOS"], 0.3), ("sparkle", m["E5-5_leo:DOSCIENTOS"] + 0.1, 0.2), ("ping", m["E5-5_leo:DOSCIENTOS"] + 0.35, 0.16)]
# cierre
EV += [("pop", g("C9", 1.8), 0.28), ("pop", g("C9", 3.8), 0.28), ("pop", g("C9", 5.8), 0.3), ("chime", g("C9", 5.9), 0.2)]

sfx_mix = np.zeros(N, dtype=np.float32)
cache = {}
for name, t, v in EV:
    if name not in cache:
        cache[name] = load(sfx_file(name))
    x = cache[name]
    if name == "riser":
        x = x[: int(2.3 * SR)] * np.linspace(0.2, 1, min(len(x), int(2.3 * SR)))
    i = max(0, int(t * SR))
    j = min(N, i + len(x))
    if j > i:
        sfx_mix[i:j] += x[: j - i] * v
save_wav("sfx.wav", sfx_mix)

# ---------- mezcla final (voces + efectos, SIN música: la pone la persona usuaria) ----------
ff(["-i", "voces.wav", "-i", "sfx.wav", "-filter_complex",
    "[0:a]aformat=channel_layouts=stereo[v];[1:a]aformat=channel_layouts=stereo[s];"
    "[v][s]amix=inputs=2:normalize=0:duration=longest[mix];[mix]alimiter=limit=0.9[out]",
    "-map", "[out]", "-ar", "48000", "audio_pre.wav"])
r = subprocess.run(["ffmpeg","-hide_banner","-i","audio_pre.wav","-af","loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json","-f","null","-"],capture_output=True)
j = json.loads(re.search(r"\{[^{}]*\}", r.stderr.decode(), re.S).group(0))
ff(["-i","audio_pre.wav","-af",f"loudnorm=I=-14:TP=-1.2:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true","-ar","48000","audio_master.wav"])

data = {"fps": FPS, "total": TOTAL, "totalFrames": acc + HOLD, "offsets": OFF, "clips": [{"id": c, "frames": n, "start": OFF[c]} for c, n in CLIPS],
        "subs": subs, "marks": marks}
out = os.path.abspath(os.path.join(HERE, "..", "..", "..", "reels", "src", "proyecto-data.json"))
json.dump(data, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("TOTAL", round(TOTAL, 2), "marks", marks)
