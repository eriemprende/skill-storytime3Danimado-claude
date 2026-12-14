# Storytime 3D animado · skill para Claude

Crea un reel vertical de 60, 90 o 120 s con una historia animada en 3D, estilo película de animación, para cualquier negocio o producto.

## Qué hace

1. Escribe el guion: gancho, cuerpo, giro y llamada a la acción.
2. Te da los prompts de los personajes y de cada clip.
3. Prepara la hoja de diálogos para las voces.
4. Monta el video con subtítulos, gráficos y efectos de sonido. No pone música.

## Qué necesitas

- [Claude Code](https://claude.com/claude-code).
- Gemini (Nano Banana) para las imágenes.
- Seedance o Veo en Google Flow para los clips.
- ElevenLabs para las voces.
- En tu ordenador: ffmpeg, Python con numpy y Node con Remotion. Para revisar la transcripción, faster-whisper.

Los efectos de sonido no vienen incluidos: usa los tuyos y ajusta sus rutas. Las plantillas de `assets/` son un ejemplo que Claude adapta a tu historia. Los créditos y límites que menciona la skill cambian: compruébalos antes de usarlos.

## Cómo instalarla

### Opción 1: pídeselo a Claude (la más fácil)

Abre Claude Code (o la pestaña **Code** de la app de Claude), pega este mensaje en el chat y envíalo:

```text
Instala la skill de Claude que está en https://github.com/eriemprende/skill-storytime3Danimado-claude
Ponla en la carpeta .claude/skills/storytime-3d-animado dentro de mi carpeta de usuario, de forma que SKILL.md quede directamente ahí.
Usa git clone y, si no tengo Git, descarga el ZIP del repositorio.
Antes de instalarla, revisa sus archivos y dime si ves algo raro.
Si la carpeta ya existe, pregúntame antes de cambiarla.
Al terminar, comprueba que el archivo está en su sitio y dime cómo usarla.
```

Claude te pedirá permiso para ejecutar los comandos. En un chat normal, sin acceso a tu ordenador, no puede instalarla.

### Opción 2: con Git

En Windows (PowerShell):

```powershell
git clone https://github.com/eriemprende/skill-storytime3Danimado-claude.git "$env:USERPROFILE\.claude\skills\storytime-3d-animado"
```

En Mac o Linux:

```bash
git clone https://github.com/eriemprende/skill-storytime3Danimado-claude.git ~/.claude/skills/storytime-3d-animado
```

### Opción 3: sin Git

1. Arriba en esta página, pulsa **Code** y después **Download ZIP**.
2. Descomprime el archivo.
3. Cambia el nombre de la carpeta a `storytime-3d-animado`.
4. Muévela a `.claude/skills/` dentro de tu carpeta de usuario. Si no existe, créala.

El archivo `SKILL.md` debe quedar en `.claude/skills/storytime-3d-animado/SKILL.md`.

## Cómo usarla

Abre una sesión nueva de Claude Code y escribe:

> Quiero un storytime 3D para mi negocio

## Licencia

MIT. Ver [LICENSE](LICENSE).
