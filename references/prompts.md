# Prompts: personajes y clips

Todo en inglés, **excepto los diálogos, que van en español de España entre «»**.

## 1. Bloque de estilo (pegar al principio de CADA prompt de imagen y clip)
```
Pixar-quality 3D animated feature film look, stylized proportions, large expressive eyes, soft subsurface skin shading, cinematic lighting, shallow depth of field, vertical 9:16, smooth natural motion.
```
## 2. Bloque de cierre (pegar al final de CADA prompt)
```
No subtitles, no text on screen, no logos, no brand names, no watermarks, no background music.
```

## 3. Imágenes de personajes (Gemini / Nano Banana): solo 2
### Imagen 1 · Reparto (protagonista look A + look B + tercer personaje que pregunta/admira)
```
[BLOQUE DE ESTILO] Character design sheet on a plain neutral gray background with three columns. Each column shows one character in full body, front view, plus a small close-up of the face in three-quarter view, same face and outfit in both. Neutral relaxed expression, even soft lighting. Column 1: [NOMBRE PROTAGONISTA], [edad]-year-old [chico/chica], [constitución], [pelo], [piel], [ojos], [cejas], wearing [ropa humilde: look A], [calzado]. Column 2: the same [NOMBRE] with the same face and hair, now in a new outfit: [ropa del éxito: look B, sin logos]. Column 3: [TERCER PERSONAJE], [descripción, expresión curiosa y amable, prendas cuidadas sin logos visibles, un detalle que lo distinga]. [BLOQUE DE CIERRE]
```
### Imagen 2 · Guía
- Si es personaje inventado: misma plantilla, una columna.
- **Si es una persona real** (adjunta fotos de cara y torso): `Turn the person in the attached photos into a stylized 3D animated movie character, keeping his face shape, eyebrows, stubble, [rasgos reconocibles] recognizable but with stylized proportions. Character design sheet on a plain neutral gray background: full body front view plus a close-up of the face in three-quarter view. [ropa fija]` → **solo la versión 3D entra en Veo/Seedance, nunca la foto real; la persona debe aprobarla.**
- Extras, decorados y coches **no son imágenes**: se describen en cada clip (siempre con el mismo texto).

**Descripción fija de personaje** (pegar idéntica en todos los clips): `NOMBRE (edad, rasgos, ropa)`. Cambiar una palabra cambia la cara.

## 4. Plantilla de clip de 8 s (Seedance 1.5 / Veo 3.1)
Ajustes: Ingredients to Video · 9:16 · 8 s · sube la imagen 1 (y la 2 si sale el guía) · 1 variante.
```
[BLOQUE DE ESTILO] Characters: [DESCRIPCIÓN FIJA 1]; [DESCRIPCIÓN FIJA 2]; [extras]. Setting for the whole clip, no other location: [decorado fijo]. Blocking: [quién está dónde desde el primer fotograma; quién es el único que camina; "nobody enters from outside the frame"; "A and B are different people and never swap places"; "only the speaker moves his mouth; the other keeps his mouth closed"]. Timeline: 0.0-X.Xs [plano + acción]. X.X-Y.Ys [plano + acción, X says in Spanish from Spain, [emoción]: «texto»]. Y.Y-8.0s [plano]. No cuts to any other location. [BLOQUE DE CIERRE]
```
Reglas que evitan casi todos los fallos:
1. **Bloqueo explícito** de posiciones en el primer fotograma (derecha/izquierda, frente a frente, quién está de espaldas a cámara).
2. **Un solo decorado por clip**. Si hace falta cambiar de lugar, es otro clip.
3. **Un solo hablante a la vez**: "only X's mouth moves".
4. **Giros**: "the whole body turns with the head, shoulders first and then head; the head never twists on its own".
5. Frases de ≤ 20 palabras por 4 s de plano (≈ 2,8 palabras/s). Si el clip lleva dos líneas, deja 0,3 s entre ellas.
6. Pantallas, camisetas y papeles: "screen plain and blank with no text". El texto se añade en el montaje.
7. Dos personas hablando = clip delicado: usa plano sobre el hombro + contraplano en vez de dos‑plano con movimiento.
8. Sin cámara compleja: un empuje lento ("slow push-in"), plano bajo, o plano fijo. Evita giros de 360° y vuelos.
9. Un clip de montaje sin diálogo (transformación) = 5 planos de ~1,6 s, "only [protagonista] appears, nobody speaks".
10. Si el clip lleva un objeto de estatus en el gancho, que sea macro de 1,2 s antes del plano con diálogo.

## 5. Veo 3.1 (Flow) vs Seedance 1.5
| | Veo 3.1 (Flow) | Seedance 1.5 |
|---|---|---|
| Coste | ≈ 10 créditos por clip de 8 s; 50 por cuenta | Gratis (probar primero aquí) |
| Calidad | Buena, a veces duplica personajes | Más estable en cara/ropa; mejor para escenas con 2–3 personas |
| Resolución | 720×1280 | 768×1366 |
| Marca de agua | No | Sí, arriba a la izquierda («CapCut AI»): recortar 52 px de arriba |
| Audio propio | Se descarta (voces de ElevenLabs) | Se descarta: alucina frases («¡Suscríbete!») |
Recomendación: **Seedance para todo; Veo para el clip que Seedance no resuelva.**

## 6. Errores conocidos y arreglos (de la producción real)
| Error | Prevención / arreglo |
|---|---|
| El otro personaje aparece detrás del que habla | Bloqueo: «A is in front of B, facing him, back to the camera. B never walks behind A» |
| El guía aparece de la nada con el coche | Un solo decorado; «from the very first frame MENTOR is already standing…; the car never moves, nobody drives in» |
| Personaje duplicado en el fondo | Aceptarlo y arreglar en el montaje: encuadre ampliado de 0,8 a 3,0 s (ver `edicion.md`) |
| Giro de cabeza de 360° | Prompt de giro «whole body turns»; si ya ocurrió, regenerar en Seedance o cortar |
| Texto raro en pantallas/camisetas | Recortar/tapar en el montaje |
| Voz del clip con palabra equivocada | No importa: la voz se sustituye |
| El clip se acaba antes que la frase | Congelar el último fotograma 7–12 fotogramas o acelerar la línea ≤ 1,15× |
| Labios y voz desfasados | Medir cuándo se abren los labios con hoja de contactos (5 fps) y empezar la voz ahí (`edicion.md`) |

## 7. Después de generar
Guarda los clips como `C1.mp4…Cn.mp4` en `edit/<proyecto>/clips/`. Antes de montar: hoja de contactos de cada clip, transcripción de su habla y notas en `notas-clips.md` (clip · estado · arreglo en el montaje · tiempos de habla).
