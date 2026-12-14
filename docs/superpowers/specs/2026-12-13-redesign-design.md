# Rediseño de jesusrtech.com: landing del servicio + guías

Fecha: 2026-12-13 · Rama: `redesign/landing-guias`
Mockup aprobado: «B · Editorial», en el lienzo https://claude.ai/artifact/AZ1ZMsgTmKNUEwDB1ExLG4

## 1. Intención

Hoy jesusrtech.com es un portafolio que presenta 4 servicios. Jesús va a ofrecer **un solo servicio**: consultoría en IA y desarrollo de software para dueños de PyMEs y equipos dentro de empresas. Lo hace solo, así que atiende como máximo 3 clientes a la vez.

La página tiene que:

- Vender ese servicio. La portada es la landing: el visitante entiende el problema, ve cómo trabaja Jesús y agenda una llamada.
- Darle a los reclutadores un camino claro al CV.
- Convertir cada video corto de Jesús en una **guía escrita** que aporte valor a su comunidad y que, al final, invite a agendar una llamada.

La postura de marca que guía todo el texto: **«No te vendo IA si no la necesitas.»** Primero se entiende el problema y luego se elige la herramienta: IA, software a la medida o solo ordenar el proceso.

## 2. Metas, no-metas y anti-metas

**Metas**
- Una portada minimalista y profesional, que se vea bien en modo oscuro (el de entrada) y en modo claro.
- El sitio en español como idioma principal, con versión en inglés.
- Una sección «Guías» bilingüe que se llene casi sola a partir de los videos.
- Que Jesús pueda seguir escribiendo todo desde Obsidian, como hoy.

**No-metas (fuera de este trabajo)**
- Reescribir el blog, el CV o los proyectos existentes. Se quedan donde están y solo toman el nuevo estilo.
- Boletín por correo, comentarios, buscador, pagos o un CMS.
- Publicar guías de forma automática.

**Anti-metas (cosas que harían fallar el proyecto aunque todo funcione)**
- Que en el sitio en vivo se vea un dato entre corchetes, como `[por definir]` o `[N]`.
- Que se invente cualquier cifra, precio, caso, resultado o testimonio.
- Guías que solo sean la transcripción pegada, sin pasos ni nada útil para hacer.
- Que se vea genérico: degradados, brillos o tarjetas con borde de color a la izquierda.

## 3. Restricciones

- Se usa lo que ya tiene el proyecto: Astro 6, Tailwind 4, MDX, pnpm, GitHub Pages y el plugin `remark-obsidian` (que ya entiende los recuadros `> [!tip]`).
- Las colecciones del sitio son carpetas de Obsidian. Para publicar hay que marcar `publish: true` a propósito.
- Regla de Jesús: **nada se publica, se envía ni se borra sin su «sí»**.
- Accesibilidad: el texto debe contrastar al menos 4.5:1 con el fondo en ambos temas, y los botones y enlaces deben medir 44 px o más para tocarse bien en el celular.

## 4. Enfoques considerados

**Para el sitio**
1. **Rediseñar sobre el sitio actual (elegido).** Se reemplazan la portada, los colores y la escala de letra, y se agregan el idioma y la colección de guías. Se conservan el CV, los proyectos y el flujo con Obsidian.
2. Hacer un sitio nuevo desde cero. Lo descartamos porque se pierde todo lo que ya funciona sin ganar nada a cambio.

**Para las guías** (Jesús eligió la primera)
1. **Una skill de Claude que convierte el guion o la transcripción de un video en una guía borrador**, en español y en inglés. Las guías quedan dentro de la carpeta de Obsidian con `publish: false`, Jesús las revisa y él mismo las publica. Se conecta con la fábrica semanal de videos.
2. Una automatización en GitHub que genera y publica sola. La descartamos porque rompe la regla del «sí», cuesta dinero en cada ejecución y nadie revisa el texto.
3. Escribirlas a mano con una plantilla. La descartamos porque no es automático, que es justo lo que Jesús pidió.

## 5. Diseño decidido

### 5.1 Estilo visual

- **Acento esmeralda** en lugar del ámbar. Lo eligió Jesús.

  | Uso | Oscuro | Claro |
  |---|---|---|
  | `--accent` | `#34c48b` | `#047857` |
  | `--accent-ink` (texto encima del acento) | `#0b0d10` | `#ffffff` |

  El contraste con el fondo da 8.7:1 en oscuro y 5.3:1 en claro.
- `--accent-hi` (el tono al pasar el mouse) lo elige quien construya: un paso más claro en oscuro y uno más oscuro en claro, verificando el contraste.
- Los grises se quedan igual, con una excepción: en oscuro, el gris tenue pasa a `#7d8794` para cumplir el contraste.
- Los colores `--ok` (verde) y `--info` (azul) se revisan para que no se confundan con el nuevo acento (decisión mía).
- Fondo oscuro: la cuadrícula de 64 px desvanecida en la portada, como en el mockup.
- **Escala de letra fija.** No se usan otros tamaños:

  | Tamaño | Uso |
  |---|---|
  | 72 px | Portada y cierre |
  | 40 px | Titular de cada sección |
  | 28 px | Nombre de la sección en la columna lateral |
  | 22 px | Títulos de tarjeta, fila o paso |
  | 18 px | Texto |
  | 15 px | Texto chico |
  | 13 px | Etiquetas en mono |

  Además, los números grandes (los de los pasos y las cifras) van en mono a 48 px.
- **Diseño de cada sección:** una columna lateral de 240 px con el número en verde (por ejemplo «01») y el nombre en 28 px. A la derecha va el contenido. En el celular, la columna lateral queda arriba del contenido.
- Se actualizan los colores y la escala de letra en `BRAND.md`. La skill `jesusrtech-brand`, que vive fuera del repositorio, se actualiza aparte.

### 5.2 Portada (ES `/`, EN `/en/`)

Las secciones van en este orden. Los textos son los del mockup B.

1. **Hero:** la línea «Consultoría en IA y desarrollo de software», el H1 «Tecnología que tu equipo sí usa.», un párrafo, los botones «Agendar llamada de 30 min» y «Cómo funciona», y el panel **Disponibilidad**, que muestra 3 cuadritos (los llenos son lugares ocupados) y el texto «N de 3 lugares libres» con el periodo.
2. **01 El problema:** «¿Te suena alguna?» con 4 frases de dolor y un párrafo de cierre.
3. **02 El servicio:** «No te vendo IA si no la necesitas.» y los 3 pasos:
   - Diagnóstico
   - Plan
   - Construcción y mentoría

   Debajo, la duración y la inversión.
4. **03 Quién soy:** la foto, dos líneas sobre Jesús y las cifras 10 (años construyendo software), 10+ (ingenieros liderados) y Google GenAI Leader.
5. **04 Casos:** tarjetas con problema, qué hice y qué cambió.
6. **05 Proyectos:** los proyectos destacados de la colección `projects`.
7. **06 Guías:** las 3 guías más recientes del idioma de la página.
8. **07 Experiencia:** los puestos de la colección `cv`, con el enlace «CV completo ↓ PDF».
9. **08 Preguntas:** 5 preguntas frecuentes.
10. **Cierre:** «¿Hablamos de tu negocio?» con el botón para agendar y el enlace al correo.

**Menú:** Servicio · Casos · Guías · Apps ↗ · CV · ES/EN · botón de tema. Blog, Uses, Videos y Decisions salen del menú, pero sus páginas siguen existiendo y se pueden enlazar desde el pie de página.

**Datos que todavía faltan.** Cada uno vive en un archivo de datos y, si está vacío, no se muestra nada:

| Dato | Dónde vive | Si está vacío |
|---|---|---|
| Lugares libres y periodo | `site.json` → `availability: { total: 3, free, period }` | Se oculta el panel |
| Duración y precio del servicio | `services.json` | Se oculta esa línea |
| Foto | `site.json` → `photo` | Se muestra un bloque con las iniciales |
| Casos | nueva colección `cases` | Se oculta la sección y su enlace del menú |
| Si atiende en persona | respuesta en `faq.json` | Se omite esa frase |

Las preguntas frecuentes se guardan en `src/data/faq.json`, con una versión por idioma.

### 5.3 Idiomas

- Se usa el sistema de idiomas de Astro: `defaultLocale: 'es'` y `locales: ['es', 'en']`, sin prefijo para el español. Las rutas en español quedan en `/` y las de inglés en `/en/...`. El `<html lang>` cambia según la página.
- Los textos fijos de la interfaz viven en `src/i18n/es.json` y `src/i18n/en.json`, con una pequeña función `t()`.
- El botón ES/EN lleva a la misma página en el otro idioma. Si esa página no existe, lleva a la portada del otro idioma.
- **Decisión mía:** en esta fase son bilingües la portada, las guías y el menú. El CV, los proyectos y el blog mantienen su texto actual y solo traducen el menú y los botones.

### 5.4 Guías: la colección

- Viven en `src/content/guias/`, con una nota de Obsidian por guía y por idioma.
- Campos de cada guía:

  | Campo | Qué guarda |
  |---|---|
  | `title` | Título |
  | `description` | «Qué vas a lograr», en una frase |
  | `lang` | `es` o `en` |
  | `translationKey` | Un texto igual en las dos versiones, para emparejarlas |
  | `pubDate` | Fecha de publicación |
  | `level` | `basico`, `intermedio` o `avanzado` |
  | `minutes` | Minutos de lectura |
  | `tools` | Lista de herramientas |
  | `tags` | Lista de etiquetas |
  | `video` | Opcional: `url` y `platform`, que puede ser `instagram`, `tiktok`, `youtube` u `otro` |
  | `cover` | Opcional: imagen de portada |
  | `publish` | `false` por defecto |

- **Rutas:** `/guias/` y `/guias/<slug>/` en español; `/en/guides/` y `/en/guides/<slug>/` en inglés.
- **Página de cada guía,** en este orden:
  1. Encabezado: etiqueta, título, «qué vas a lograr» y una fila con nivel, minutos y herramientas.
  2. El video incrustado. Si la plataforma no deja incrustarlo, se muestra una tarjeta con un enlace.
  3. El cuerpo de la guía.
  4. Al final, siempre, la tarjeta «¿Lo quieres aplicado a tu negocio?» con el botón para agendar. La pone el diseño de la página: no se escribe en el texto de la guía.
- **Cómo se ve cada cosa que se escribe en Markdown.** Todo es Markdown normal y también se lee bien en Obsidian:

  | En Markdown | En el sitio |
  |---|---|
  | `> [!resumen]` | Un recuadro de resumen al inicio |
  | `## Paso 1 · Título` | Un paso con su número grande en verde |
  | `> [!tip]`, `> [!warning]` | Recuadros de consejo o de aviso |
  | Bloque de código con lenguaje `prompt` | Tarjeta «Prompt» con botón **Copiar** |
  | `> [!antes]` y `> [!despues]` seguidos | Dos columnas lado a lado |
  | `> [!check]` con una lista de casillas | La lista final «¿Lo hiciste bien?» |

  Para lograrlo se extiende `remark-obsidian` o se agrega un plugin de rehype pequeño. Los colores van con el nuevo acento.
- La plantilla vive en `src/content/guias/_plantillas/guia.md`. La carpeta empieza con `_`, así que el sitio no la publica.

### 5.5 La skill que escribe guías

- Se llama `jesusrtech-guia` y vive en `~/.claude/skills/`, fuera de este repositorio. Por eso es una entrega aparte dentro del mismo plan.
- **Qué recibe:** el guion de la fábrica semanal, la transcripción del video, o ambos. También puede recibir el enlace al reel.
- **Qué entrega:** dos notas en `src/content/guias/`, `<slug>.md` en español y `<slug>.en.md` en inglés. Ambas comparten `translationKey`, siguen la plantilla y llevan `publish: false`.
- **Sus reglas:**
  - Reescribe el contenido como tutorial: pasos que se pueden seguir y prompts listos para copiar. No pega la transcripción.
  - No inventa datos, cifras ni resultados. Lo que no sabe lo marca con `[verificar]`.
  - La versión en inglés es una adaptación, no una traducción palabra por palabra.
  - Nunca cambia `publish` a `true`.
- Desde la fábrica semanal se agrega un paso opcional: «generar guías de la semana».
- **Revisión antes de publicar:** el build falla si una guía con `publish: true` todavía contiene `[verificar]` o `[por definir]`.

## 6. Pruebas («terminado» quiere decir)

- `pnpm build` pasa sin errores.
- La portada se revisa en ES y en EN, en tema claro y oscuro, en 375 px (celular) y en 1280 px (escritorio). Se ve como el mockup B y no aparece ningún corchete.
- Una guía de ejemplo en ES y EN se ve con todos sus bloques especiales y el botón Copiar funciona.
- Si se quita un dato de los archivos (lugares libres, casos o precio), su sección desaparece sin dejar hueco.
- Una auditoría de accesibilidad de la portada y de una guía no encuentra errores de contraste ni de nombres.
- El build falla si una guía publicada todavía tiene `[verificar]`.

## 7. Lo que se deja a quien construya

- Cómo dividir los componentes, qué nombres de clases usar y si las secciones salen como componentes o de un solo archivo de página.
- Cómo se ve la página que lista las guías: una lista simple, con un filtro por etiqueta si sale barato.
- Qué hacer con los componentes viejos de la portada (`Services`, `FeaturedVideos`): borrarlos o archivarlos.
- Cómo se incrusta el video de cada plataforma.
