# Edición: subtítulos, gráficos, efectos de sonido y mezcla (sin música)

Plantillas en `assets/`:
- `build_audio.template.py`: coloca las voces sobre cada clip (tabla LINES), genera efectos (SFX), mezcla **voces + efectos**, normaliza y escribe los datos de subtítulos en `reels/src/<proyecto>-data.json`. **No genera música.**
- `Storytime3D.template.tsx`: composición Remotion (clips, subtítulos, tarjetas «DÍA N», notificaciones, precios, final en 3 golpes). Copiar a `reels/src/`, renombrar, registrar en `Root.tsx` con `width=1080 height=1920 fps=24 durationInFrames=<totalFrames>`, y copiar los clips a `reels/public/<proyecto>/`.

Requisitos: ffmpeg, Python con numpy, Node con Remotion (`@remotion/google-fonts`, `@remotion/layout-utils`).

## 1. Cronología
- `CLIPS = [("C1", 190), ...]` = fotogramas a 24 fps que se usan de cada clip (190–199 ≈ 7,9–8,3 s). Los clips se encadenan; `OFF[cid]` es el inicio de cada uno.
- `HOLD` = fotogramas de cierre extra congelando el último plano para el texto final (72 ≈ 3 s; 120 si el CTA necesita más aire).
- Si una frase termina después del clip, congelar el último fotograma (`Freeze`) unos fotogramas o acelerar la voz.

## 2. Colocar las voces
`LINES = (archivo, clip, inicio_en_el_clip, factor_atempo, quién, texto_subtítulo)`
1. Quita el silencio de principio y fin, high-pass 70 Hz, `atempo` (1,0–1,15), `loudnorm I=-17`.
2. **Inicio = cuando se abren los labios, no cuando el clip tiene audio.** Para medirlo: `ffmpeg -i Cn.mp4 -vf "fps=5,crop=iw:ih*0.6:0:0,scale=270:-1,tile=10x2" hoja.jpg` y mirar en qué fotograma se abre la boca. Aprendido: la voz entrando 0,3 s antes que los labios se nota enseguida.
3. Revisión: transcribir el master con faster-whisper (decodificando con ffmpeg a numpy, `vad_filter=True`) y comprobar que están todas las líneas en su tiempo.
4. Superposición de 0,3 s sobre el corte siguiente es aceptable (la voz continúa tras el corte).
5. Aceleración: ≤ 1,15× casi no se nota; > 1,2× suena apresurado, mejor acortar la frase.
6. **Risas**: un solo audio de risas → dos: uno original (+5 % tono: `asetrate=44100*1.05,aresample=44100,atempo=0.952`) y otro más grave (`asetrate=44100*0.86,aresample=44100,atempo=1.163`), entrada con 0,15 s de diferencia.

## 3. Subtítulos
- Fuente **Montserrat 800** (`@remotion/google-fonts/Montserrat`), blanco, **MAYÚSCULAS**, 76–88 px, centrados, `top ≈ 1380` (tercio inferior; dejar libre la zona de la interfaz de Instagram debajo de 1700).
- Sombra: `0 4px 0 rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.85)`.
- **1–3 palabras por bloque (≤ 18 caracteres)**, cambian con la voz; los tiempos por palabra se reparten por longitud de palabra entre inicio y fin de la voz (el script ya lo hace).
- Corte de bloque extra tras `?` y tras «EUROS».
- Entrada: escala 0,9 → 1 y fundido en 3–4 fotogramas.
- **Color de acento (#FFD34D) solo** en cifras y la palabra clave (`ACCENT = new Set([...])`); el resto, blanco.
- Sin subtítulos en las risas ni en los planos sin habla.

## 4. Gráficos hechos en el montaje (no se piden a la IA)
- **Tarjetas «DÍA N»** arriba (`top ≈ 190`), fondo oscuro semitransparente, borde blanco, entrada con rebote, una por tramo del clip de montaje (p. ej. DÍA 1 · DÍA 2 · DÍA 3 · DÍA 4–11 · DÍA 12).
- **Notificaciones «NUEVO PEDIDO»**: tarjetas blancas que entran desde la derecha (3 a intervalos de 0,4 s) con punto verde.
- **Cifras**: «40 €» (acento) / «300 €» (blanco) / «260 €» (acento) en gran tamaño (≈ 230 px) cuando se dicen, con rebote y sombra dura.
- **Viñeta suave** de borde (`radial-gradient` rgba 0 → .28).
- **Color natural**: `contrast(1.03) saturate(1)`; sin balance de blancos automático. Un mismo ajuste ligero a todos los clips.
- **Marca de agua de Seedance**: recorte de 52 px arriba (caja 1122×1996, `left:-21, top:-76` dentro de 1080×1920) más un empuje lento de 4,5 %.
- **Personaje duplicado**: de 0,8 a 3,0 s encuadre ampliado (caja 1944×3456, `top:-405`, origen 20 % 35 %) que deja fuera el duplicado.
- **Sin título ni rótulos al principio**: el vídeo empieza directo con la escena.

## 5. Final en tres golpes (misma posición, misma tipografía)
Dentro del último clip (C9), con T1 = 1,8 s, T2 = 3,8 s, T3 = 5,8 s:
1. Frase 1 (T1–T2, 2 s): «NO NECESITAS PARECER RICO» (blanco, 96 px, 2 líneas).
2. Frase 2 (T2–T3, 2 s): «NECESITAS APRENDER A GENERAR DINERO» (blanco, 96 px, 3 líneas).
3. CTA (T3 → fin): `COMENTA` blanco 130 px + **`PALABRA CLAVE`** en acento (`fitSize` para que quepa en 940 px).
- Bloque `position:absolute; top:1230; height:460; display:flex; justify-content:center` para que las tres frases estén **en el mismo sitio**.
- Degradado oscuro desde `top:1000` para dar legibilidad.
- Cada frase **sustituye** a la anterior (no se acumulan). Texto de las frases: adaptarlo al negocio (mensaje de contraste + CTA).
- Cierre a negro en los últimos 14 fotogramas.

## 6. Efectos de sonido (sin música)
Origen: `~/.claude/skills/media-use/audio/assets/sfx/*.mp3` (chime, click, error, glitch, impact-bass-1/2, notification, ping, pop, riser, sparkle, whoosh, whoosh-cinematic, whoosh-short) o `estilos/panel-coral/sfx/*.wav`.
| Momento | Efecto | Volumen |
|---|---|---|
| Cambio de clip/escena | `whoosh-short` en `OFF[c] − 0.05` | 0,2–0,22 |
| Entrada triunfal | `whoosh-cinematic` 0,35 s antes + `impact-bass-2` | 0,35 / 0,5 |
| Tarjeta «DÍA N» | `pop` | 0,3 |
| Notificaciones | `notification` ×3 | 0,2 |
| Último día / remate del montaje | `impact-bass-1` + `pop` + `riser` | 0,35 / 0,3 / 0,3 |
| Cifra en pantalla | `pop` en el momento de la palabra + `ping`, `error` (cifra del antagonista), `sparkle` (cifra buena) | 0,12–0,3 |
| Frases del final | `pop` en T1, T2, T3 + `chime` en T3 | 0,28–0,3 |
Los efectos no deben tapar las voces: volúmenes bajos; el master aplica `alimiter` y `loudnorm`.

## 7. Mezcla y entrega
- Voces `×0,8`, SFX, `alimiter=limit=0.9`, **loudnorm de 2 pasadas a −14 LUFS, TP −1,2** (la 1.ª pasada mide, la 2.ª aplica con `linear=true`).
- Render mudo: `npx remotion render src/index.ts <Id> video_mudo.mp4 --concurrency=2 --crf=18 --muted`.
- Mux: `ffmpeg -i video_mudo.mp4 -i audio_master.wav -c:v copy -c:a aac -b:a 256k -shortest master.mp4`.
- Revisión: hoja de fotogramas (inicio, final, cada tarjeta), transcripción final y nivel (`ebur128=peak=true`).
- Copiar a `Resultados/<proyecto>-<fecha>-master.mp4`. 1080×1920, 24 fps.
- **Música:** no se incluye. Si la persona usuaria trae una pista, añadirla en `build_audio` con `volume` bajo y `sidechaincompress` bajo las voces, y volver a normalizar.
