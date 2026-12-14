---
name: storytime-3d-animado
description: Crea un Storytime 3D animado vertical (reel de 60, 90 o 120 s, estilo película de animación) para cualquier negocio o producto, con créditos mínimos. Escribe el guion (gancho, cuerpo, giro, CTA), da los prompts de personajes (Gemini / Nano Banana) y de clips (Seedance 1.5 / Veo 3.1 en Flow), prepara la hoja de diálogos para ElevenLabs y monta el vídeo con subtítulos, gráficos y efectos de sonido (sin música). Úsala cuando pidan "storytime 3D", "historia animada con IA", "reel animado tipo Pixar", "caso de éxito dramatizado", "historia de ayuda" para otro negocio, o quieran convertir un producto, servicio o método en una mini historia animada.
---

# Storytime 3D animado

Reel vertical 9:16 de una mini historia en 3D estilo película de animación: un personaje con un problema, un guía que le da un método, una transformación y un **giro final** (quien recibió ayuda acaba ayudando y recomendando a otros), cerrado con una llamada a la acción. **Tono cálido, de ayuda y referencia: nadie se burla ni humilla a nadie.**

## Reparto de trabajo (fijo)
| Qué | Quién / herramienta |
|---|---|
| Imágenes de personajes | La persona usuaria, en **Gemini o Nano Banana** (2 imágenes; tú das los prompts) |
| Clips animados de 8 s | La persona usuaria, en **Seedance 1.5** (gratis, mejor) o **Veo 3.1 en Flow** (≈10 créditos por clip; con 50 créditos salen 5 clips por cuenta) |
| Voces | La persona usuaria, en **ElevenLabs** (tú das la hoja de diálogos). Voz de texto a voz suelta suena "fijada": mejor que las genere ella con emoción, y tú las colocas |
| Guion, prompts, hoja de voces, montaje, subtítulos, efectos, mezcla, entrega | Tú |
| Música | **No se pone.** La añade la persona usuaria después. El master sale solo con voces y efectos; ofrece mezclarla bajo las voces cuando la tenga |

## Regla de oro: pocos créditos
- **Duraciones y presupuesto** (clips de 8 s, cada clip lleva 2–4 planos dentro con tiempos):
  | Duración | Clips | Imágenes Gemini | Cierre con texto |
  |---|---|---|---|
  | 60 s | 7 | 2 | ≈ 4 s |
  | 90 s | 9–11 | 2 | ≈ 3–5 s |
  | 120 s | 14–15 | 2–3 | ≈ 5 s |
- Una sola variante por clip. Pide primero los clips delicados (dos personas hablando) y deja 1 clip de repuesto.
- **Siempre se arregla en el montaje antes que regenerar** (recorte, ampliar, congelar fotograma, quitar audio). Mira `references/edicion.md` y `references/prompts.md` → "Errores conocidos".
- Los decorados y personajes secundarios **no son imágenes**: van descritos en el prompt de cada clip.

## Flujo de trabajo
1. **Brief** (pregunta solo lo que falte, en una sola tanda): negocio/producto y a quién vende, duración (60/90/120), qué problema vive el protagonista, quién es el guía (¿persona real? → estilizada en 3D, **nunca subir su foto real a Veo/Seedance** y **nunca clonar su voz sin permiso**), **palabra del CTA** ("Comenta PROVEEDOR…"), qué NO se puede decir (promesas de dinero, réplicas, marcas reales).
2. **Guion y estructura** → `references/estructura.md` (gancho, cuerpo, giro, CTA, tabla de planos con ángulos, versiones por negocio). Entrega una tabla clip a clip y pide OK.
3. **Prompts de personajes** (2 imágenes Gemini/Nano Banana) → `references/prompts.md`. Aprobar la 1 antes de generar la 2.
4. **Prompts de clips** (C1…Cn, 8 s) con bloqueo de posiciones → `references/prompts.md`. Entrégalos en un archivo `prompts-gemini-flow.md` en la carpeta del proyecto (`edit/<proyecto>/`).
5. **Hoja de diálogos para ElevenLabs** (archivo por línea, emoción, texto exacto, duración máxima) → `references/voces.md`.
6. **Recibir clips**: revisar cada uno con hoja de contactos y transcripción; anotar problemas y arreglos (`notas-clips.md`).
7. **Montaje** → `references/edicion.md`: copia `assets/build_audio.template.py` y `assets/Storytime3D.template.tsx` (Remotion), ajusta tiempos, renderiza, mezcla a −14 LUFS **sin música**.
8. **Entrega**: archivo en `Resultados/`, y **copy del post** con el aviso "historia ficticia hecha con IA" (el aviso va en el copy, no en el vídeo salvo que lo pidan) y el CTA.

## Preferencias aprobadas (no volver a discutirlas)
- **El vídeo empieza directo con la escena**, sin título ni letras al principio: que haya intriga.
- Subtítulos: blanco, mayúsculas, Montserrat 800, 1–3 palabras que cambian con la voz, tercio inferior; solo las **cifras clave y la palabra clave** en dorado/acento.
- **Final en tres golpes, misma posición y misma tipografía**: frase 1 (2 s) → desaparece → frase 2 (2 s) → desaparece → CTA con la palabra de acción en blanco y la **palabra clave en color de acento** («COMENTA» blanco + «PROVEEDOR» amarillo). Sin botón ni subtítulo extra salvo que lo pidan; "y te mando la info" va en el copy.
- **Tono: ayuda y referencia, sin burlas.** El conflicto viene de una situación, no de un personaje que ridiculiza; el tercero personaje solo pregunta o admira.
- Sin etiquetas "dramatización" ni "hecho con IA" en pantalla (van en el copy).
- Efectos de sonido sí: pops en cifras y tarjetas, whooshes entre escenas, impactos, notificaciones. Música no.
- Nunca texto de marcas reales, logos ni réplicas; todo texto en pantallas se hace en el montaje (la IA escribe mal).

## Entregables por proyecto (carpeta `edit/<proyecto>/`)
`estructura-produccion.md` · `prompts-gemini-flow.md` · `guion-dialogos-para-tus-voces.md` · `notas-clips.md` · `clips/C1.mp4…` · `voces/*.mp3` · `montaje/` (build_audio.py, video_mudo.mp4, master) · copia final en `Resultados/`.
