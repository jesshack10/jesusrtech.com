# Rediseño: landing del servicio + guías bilingües — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar la portada de jesusrtech.com por la landing del servicio (mockup B), en ES/EN y con acento esmeralda, y agregar una colección «Guías» bilingüe que se llena desde la skill `jesusrtech-guia`.

**Architecture:** Mismo sitio Astro. Los colores y la escala de letra viven en `global.css`. Los textos de la interfaz viven en `src/i18n/*.json`, y los datos del negocio en `src/data/*.json`, con helpers puros que deciden qué se muestra. La landing es un componente `Landing.astro` con un prop `lang`, usado por `/` y `/en/`. Las guías son una colección de contenido nueva y su formato especial se agrega con un plugin de rehype.

**Tech Stack:** Astro 6, Tailwind 4, MDX, pnpm, vitest (nuevo, solo para helpers y plugins).

**Spec:** `docs/superpowers/specs/2026-12-13-redesign-design.md`. Mockup de referencia, con todos los textos en ES: `docs/superpowers/specs/2026-12-13-mockup-b.dc.html`.

## Global Constraints

- Acento: oscuro `#34c48b` (ink `#0b0d10`), claro `#047857` (ink `#ffffff`). En oscuro, `--text-muted` pasa a `#7d8794`.
- Escala de letra cerrada: 72 / 40 / 28 / 22 / 18 / 15 / 13 px, y 48 px mono para los números grandes. No se usa ningún otro tamaño en la landing ni en las guías.
- La columna lateral de cada sección mide 240 px: número mono en el acento y nombre de 28 px. En el celular se apila arriba del contenido.
- El español va sin prefijo (`/`, `/guias/…`) y el inglés con `/en/` (`/en/`, `/en/guides/…`).
- En el HTML final nunca aparece `[por definir]`, `[verificar]`, `[N]`, `[trimestre]` ni `TODO`.
- No se inventan cifras, precios, casos ni testimonios. Un dato vacío oculta su bloque.
- Las guías nacen con `publish: false`. La skill nunca cambia `publish`.
- Contraste de texto ≥ 4.5:1 en ambos temas y zonas táctiles ≥ 44 px.
- Nada de degradados decorativos, brillos ni tarjetas con borde izquierdo de color.

## Review Focus

1. Una guía que solo existe en ES: el botón ES/EN debe llevar a `/en/`, nunca a una página 404. Lo cubre el test de `altLangPath` (Task 2).
2. `availability.free` mayor que `total`, negativo o igual a 0: el panel debe mostrar valores dentro de 0..total, sin romperse. Lo cubre el test de `availabilityView` (Task 3).
3. El video de una guía es de Instagram o TikTok, que no se pueden incrustar: debe mostrarse una tarjeta con enlace, nunca un iframe roto. Lo cubre el test de `videoEmbed` (Task 6).
4. Una guía publicada con `[verificar]` dentro de un bloque de código: el build debe fallar igual. Lo cubre el test de `assertPublishable` (Task 4).
5. Valores `"TODO"` o vacíos en `site.json`, como el de YouTube que ya existe: se tratan como dato faltante y su bloque se oculta. Lo cubre el test de `isFilled` (Task 3).

---

### Task 1: Tokens, escala de letra y harness de tests

**Files:**
- Modify: `package.json` (agregar devDeps `vitest`, `unified`, `remark-parse`, `remark-rehype`, `rehype-stringify` y el script `"test": "vitest run"`)
- Create: `src/utils/contrast.ts`
- Create: `src/utils/contrast.test.ts`
- Modify: `src/styles/global.css:29-70` (tokens) y una sección nueva `/* type scale */`
- Modify: `BRAND.md` (colores y escala)

**Interfaces:**
- Produces: `contrastRatio(a: string, b: string): number` (hex `#rrggbb`). Clases utilitarias en `global.css`:
  - Tamaños: `.t-display` (72), `.t-h2` (40), `.t-side` (28), `.t-h3` (22), `.t-body` (18), `.t-small` (15), `.t-label` (13, mono, mayúsculas, `.1em`), `.t-big` (48, mono, acento).
  - Bloques: `.section-block` (flex wrap, `gap: 24px 56px`, `padding: 104px 0`, borde superior `--line`), `.section-side` (`flex: 0 0 240px`), `.section-main` (`flex: 999 1 560px; min-width: 0`).

- [ ] **Step 1: Instalar deps y script.** `pnpm add -D vitest unified remark-parse remark-rehype rehype-stringify`, y agregar `"test": "vitest run"`.
- [ ] **Step 2: Escribir el test que falla.** En `src/utils/contrast.test.ts`:
  - `contrastRatio('#ffffff','#000000')` es aproximadamente 21.
  - `test('accent tokens pass AA')` lee `src/styles/global.css` con `fs`, extrae `--accent` y `--bg-base` de `:root` y de `.dark`, y comprueba que el ratio sea ≥ 4.5 en ambos.
  - Lo mismo para `--text-muted` sobre `--bg-base`.
- [ ] **Step 3: Correr.** `pnpm test`. Resultado esperado: FAIL, porque `contrastRatio` no existe.
- [ ] **Step 4: Implementar `contrastRatio`** con la fórmula de luminancia relativa de WCAG.
- [ ] **Step 5: Cambiar los tokens en `global.css`.**
  - `:root`: `--accent #047857`, `--accent-ink #ffffff`.
  - `.dark`: `--accent #34c48b`, `--accent-ink #0b0d10`, `--text-muted #7d8794`.
  - `--accent-hi`: un tono más oscuro en claro y uno más claro en oscuro, verificando el contraste.
  - `--ok` e `--info`: ajustarlos para que no se confundan con el acento (por ejemplo, que `--ok` no sea verde).
  - Agregar las clases de la escala y de `.section-*`.
  - `@media (max-width: 767px)`: `.section-side { flex-basis: 100% }`.
- [ ] **Step 6: Correr.** `pnpm test`. Resultado esperado: PASS.
- [ ] **Step 7: Actualizar `BRAND.md`.** Esmeralda en lugar de ámbar, con la tabla de valores, y la escala de 7 tamaños. Quitar la frase que prohíbe el verde como acento, si está.
- [ ] **Step 8: Commit.** `feat: emerald accent, fixed type scale, vitest harness`

### Task 2: Idiomas (ES por defecto, EN en /en/)

**Files:**
- Modify: `astro.config.mjs` (`i18n: { defaultLocale: 'es', locales: ['es','en'], routing: { prefixDefaultLocale: false } }`)
- Create: `src/i18n/es.json`, `src/i18n/en.json`
- Create: `src/i18n/index.ts`
- Create: `src/i18n/index.test.ts`
- Modify: `src/layouts/BaseLayout.astro` (prop `lang`, `<html lang={lang}>`, enlaces `<link rel="alternate" hreflang>`)
- Modify: `src/layouts/PageLayout.astro` (pasar `lang`)

**Interfaces:**
- Produces:
  - `type Lang = 'es' | 'en'`
  - `t(lang: Lang, key: string): string`. Si falta la clave en `en`, cae a `es`. Si falta en ambos, devuelve la clave.
  - `langFromUrl(url: URL): Lang`
  - `altLangPath(path: string, to: Lang, existing: Set<string>): string`. Mapa de rutas: `/guias/x/` ↔ `/en/guides/x/` y `/` ↔ `/en/`. Si la ruta destino no está en `existing`, devuelve la portada del idioma destino.
  - `BaseLayout` y `PageLayout` aceptan `lang?: Lang`, con `'es'` por defecto.
- Claves mínimas en los JSON: `nav.service`, `nav.cases`, `nav.guides`, `nav.apps`, `nav.cv`, `cta.book`, `cta.how`, `theme.toggle`, `footer.*`, `guide.level.basico|intermedio|avanzado`, `guide.minutes`, `guide.cta.title`, `guide.cta.body`, `guide.copy`, `guide.copied`, `guide.watch`. Los textos en ES salen del mockup. EN es una adaptación natural.

- [ ] **Step 1: Escribir los tests que fallan.**
  - `t('en','nav.guides') === 'Guides'`.
  - `t('en','solo.es')` cae al texto en ES.
  - `altLangPath('/guias/foo/','en', new Set(['/en/guides/foo/'])) === '/en/guides/foo/'`.
  - `altLangPath('/guias/foo/','en', new Set()) === '/en/'`.
  - `altLangPath('/en/','es', new Set()) === '/'`.
  - `langFromUrl(new URL('https://x/en/guides/'))` devuelve `'en'`.
- [ ] **Step 2: Correr** `pnpm test src/i18n`. Resultado esperado: FAIL.
- [ ] **Step 3: Implementar `src/i18n/index.ts` y los dos JSON.**
- [ ] **Step 4: Correr.** Resultado esperado: PASS.
- [ ] **Step 5: Config y layouts.** Cambiar `astro.config.mjs` y los layouts, y correr `pnpm build`. Resultado esperado: el build pasa y `dist/index.html` contiene `<html lang="es"`.
- [ ] **Step 6: Commit.** `feat: es/en routing and ui strings`

### Task 3: Datos del negocio y reglas de «si está vacío, se oculta»

**Files:**
- Modify: `src/data/site.json`:
  - `availability` pasa a ser `{ "total": 3, "free": null, "period": { "es": "", "en": "" } }`.
  - Se agrega `"photo": ""`.
  - Se agregan `"role"` y `"positioning"` bilingües, `{es,en}`, con los textos del mockup.
- Modify: `src/data/services.json`. Se reemplaza el contenido por el servicio único bilingüe:

  ```json
  { "es": { "steps": [ { "label": "Diagnóstico", "title": "Qué necesitas de verdad", "body": "…" }, … ] }, "en": { … }, "duration": { "es": "", "en": "" }, "price": { "es": "", "en": "" } }
  ```

  Los 3 pasos van con el texto exacto del mockup.
- Create: `src/data/faq.json`, con forma `{ "es": [{ "q": "…", "a": "…" }], "en": [ … ] }`. Las 5 preguntas del mockup. La respuesta de «¿Trabajas a distancia?» termina en «…de todo México y fuera.», sin la frase de presencial.
- Create: `src/utils/visibility.ts`
- Create: `src/utils/visibility.test.ts`

**Interfaces:**
- Produces:
  - `isFilled(v: unknown): boolean`. Es `false` para `null`, `undefined`, `''`, solo espacios, cualquier texto que empiece con `TODO` (sin importar mayúsculas) o que contenga `[` seguido de `]`.
  - `availabilityView(a: { total: number; free: number | null; period: Record<Lang,string> }, lang: Lang): null | { total: number; free: number; taken: number; period: string }`. Devuelve `null` si `free` es `null` o si el periodo no está lleno. `free` se limita a 0..total.
  - `pickLang<T>(v: Record<Lang,T>, lang: Lang): T`

- [ ] **Step 1: Escribir los tests que fallan.**
  - `isFilled('TODO')`, `isFilled('  ')` e `isFilled('[por definir]')` dan `false`. `isFilled('Q1 2027')` da `true`.
  - `availabilityView({total:3,free:5,period:{es:'Q1',en:'Q1'}},'es')` devuelve `{free:3,taken:0}`.
  - Con `free:-1` devuelve `free:0, taken:3`.
  - Con `free:null` devuelve `null`.
  - Con `period.es:''` devuelve `null`.
- [ ] **Step 2: Correr** `pnpm test src/utils/visibility`. Resultado esperado: FAIL.
- [ ] **Step 3: Implementar** `visibility.ts` y los cambios en los JSON.
- [ ] **Step 4: Correr.** Resultado esperado: PASS.
- [ ] **Step 5: Ajustar los usos viejos.** Buscar con `rg "services.json|availability\.(status|message)|site\.role|site\.positioning" src` y adaptar cada uso, o marcarlo para borrar en la Task 8. `pnpm build` debe pasar.
- [ ] **Step 6: Commit.** `feat: bilingual service data with hide-when-empty rules`

### Task 4: Colecciones `guias` y `cases`, plantilla y freno de publicación

**Files:**
- Modify: `src/content.config.ts`. Agregar estas dos colecciones:
  - `guias`: glob `PATTERN`, base `./src/content/guias`. Campos:

    | Campo | Tipo |
    |---|---|
    | `title` | string |
    | `description` | string |
    | `lang` | `'es'` o `'en'` |
    | `translationKey` | string |
    | `pubDate` | date |
    | `level` | `basico`, `intermedio` o `avanzado` |
    | `minutes` | number |
    | `tools` | string[], vacío por defecto |
    | `tags` | string[], vacío por defecto |
    | `video` | opcional: `{ url: string (url), platform: instagram, tiktok, youtube u otro }` |
    | `cover` | opcional |
    | `publish` | `false` por defecto |

  - `cases`: base `./src/content/cases`. Campos:

    | Campo | Tipo |
    |---|---|
    | `lang` | `'es'` o `'en'` |
    | `business` | string |
    | `problem` | string |
    | `solution` | string |
    | `result` | string |
    | `order` | número opcional |
    | `publish` | `false` por defecto |

- Create: `src/content/guias/_plantillas/guia.md`. Es la plantilla con el formato de la sección 5.4 del spec: frontmatter, `> [!resumen]`, `## Paso 1 · …`, un bloque ```` ```prompt ````, `> [!antes]` y `> [!despues]` seguidos, y `> [!check]` con casillas.
- Create: `src/content/cases/.gitkeep`
- Create: `src/utils/guides.ts`
- Create: `src/utils/guides.test.ts`
- Modify: `src/plugins/remark-obsidian.mjs:22-26`. Agregar `guias: '/guias'` a `ROUTED` para que los wikilinks apunten bien.

**Interfaces:**
- Produces:
  - `guideSlug(id: string): string`. Quita un sufijo `.en` o `.es` y la extensión: `'foo.en'` da `'foo'`.
  - `guideUrl(lang: Lang, slug: string): string`. Da `/guias/<slug>/` o `/en/guides/<slug>/`.
  - `visibleGuides<T extends { data: { publish: boolean; lang: Lang; pubDate: Date } }>(all: T[], lang: Lang, dev: boolean): T[]`. Filtra por idioma y por `publish || dev`, y ordena de la más nueva a la más vieja.
  - `assertPublishable(entry: { id: string; body?: string; data: { publish: boolean } }): void`. Lanza un `Error` que nombra el id si `publish` es `true` y el cuerpo contiene `[verificar]` o `[por definir]`, sin importar mayúsculas y aunque esté dentro de un bloque de código.

- [ ] **Step 1: Escribir los tests que fallan.**
  - `guideSlug('como-x.en') === 'como-x'`.
  - `guideUrl('en','a') === '/en/guides/a/'`.
  - `visibleGuides` oculta las no publicadas si `dev=false` y las muestra si `dev=true`.
  - `assertPublishable` lanza error con `publish:true` y body ```` "```\n[verificar]\n```" ````, y no lanza con `publish:false`.
- [ ] **Step 2: Correr** `pnpm test src/utils/guides`. Resultado esperado: FAIL.
- [ ] **Step 3: Implementar** `guides.ts`, el esquema, la plantilla y el cambio en `ROUTED`.
- [ ] **Step 4: Correr** `pnpm test`, luego `pnpm build`. Resultado esperado: PASS y la plantilla no genera página.
- [ ] **Step 5: Commit.** `feat: guias and cases collections with publish guard`

### Task 5: Formato especial de las guías (plugin de rehype + estilos)

**Files:**
- Modify: `src/plugins/remark-obsidian.mjs:31-45`. Agregar a `CALLOUTS`: `resumen: 'Resumen'`, `summary: 'Summary'`, `antes: 'Antes'`, `before: 'Before'`, `despues: 'Después'`, `after: 'After'`, `check: '¿Lo hiciste bien?'`, `checklist: 'Did you get it right?'`.
- Create: `src/plugins/rehype-guide.mjs`
- Create: `src/plugins/rehype-guide.test.ts`
- Modify: `astro.config.mjs` (`markdown.rehypePlugins: [rehypeGuide]`)
- Modify: `src/styles/global.css`. Estilos de `.guide-step`, `.prompt-card`, `.before-after` y de los callouts nuevos, con la escala de la Task 1.

**Interfaces:**
- Produces: `rehypeGuide()`, un plugin de unified. Transforma así:
  - Un `h2` cuyo texto coincide con `/^(Paso|Step)\s+(\d+)\s*[·:.-]\s*(.+)$/` recibe la clase `guide-step` y `data-step="<n>"`, y su texto queda como `<span class="t-big">0n</span><span>título</span>`.
  - `pre > code.language-prompt` pasa a ser `<figure class="prompt-card"><figcaption class="t-label">Prompt</figcaption><pre>…</pre><button type="button" class="prompt-copy" data-copy>Copiar</button></figure>`. El texto del botón se corrige por idioma en la Task 6.
  - Un `aside.callout-antes` o `aside.callout-before` seguido de inmediato por `aside.callout-despues` o `aside.callout-after` se envuelve en `<div class="before-after">`.

- [ ] **Step 1: Escribir los tests que fallan.** Pasan el Markdown por `unified().use(remarkParse).use(remarkObsidian).use(remarkRehype).use(rehypeGuide).use(rehypeStringify)` y comprueban:
  - `## Paso 2 · Configura` produce `class="guide-step"` y `data-step="2"`.
  - ```` ```prompt\nhola\n``` ```` produce `class="prompt-card"` y `data-copy`.
  - `> [!antes]\n> a\n\n> [!despues]\n> b` produce un solo `class="before-after"` con ambos callouts dentro.
  - `## Pasos previos` no recibe la clase `guide-step`.
- [ ] **Step 2: Correr** `pnpm test src/plugins`. Resultado esperado: FAIL.
- [ ] **Step 3: Implementar** el plugin, los callouts nuevos, la config y los estilos. `.before-after` es una cuadrícula de 2 columnas en ≥768 px y de 1 columna en celular.
- [ ] **Step 4: Correr.** Resultado esperado: PASS.
- [ ] **Step 5: Commit.** `feat: guide markdown blocks (steps, prompt cards, before/after)`

### Task 6: Páginas de guías (ES y EN)

**Files:**
- Create: `src/pages/guias/index.astro`, `src/pages/guias/[slug].astro`
- Create: `src/pages/en/guides/index.astro`, `src/pages/en/guides/[slug].astro`
- Create: `src/layouts/GuideLayout.astro`
- Create: `src/components/guides/GuideCard.astro`, `src/components/guides/VideoEmbed.astro`, `src/components/guides/GuideCta.astro`
- Modify: `src/utils/video.ts`. Agregar `videoEmbed`.
- Create: `src/utils/video.test.ts`
- Create: `src/content/guias/_ejemplo/` con un ejemplo de guía en ES y EN (`publish: false`), solo para revisarla en `pnpm dev`. La carpeta empieza con `_`, así que nunca se publica.

**Interfaces:**
- Consumes: `visibleGuides`, `guideSlug`, `guideUrl`, `assertPublishable` (Task 4); `t`, `altLangPath` (Task 2); `primaryCta` (de `src/utils/cta.ts`).
- Produces:
  - `videoEmbed(url: string, platform: string): { kind: 'iframe'; src: string } | { kind: 'link'; href: string }`. YouTube devuelve un iframe con `youtube-nocookie` (reusa `youtubeEmbedUrl`). Todo lo demás devuelve un enlace.
  - `GuideCard` recibe `{ entry, lang }`.
  - `GuideLayout` recibe `{ entry, lang, altPath }`.
- Orden de la página: etiqueta `t-label` (tags[0]), H1 en `t-h2` (40 px), `description` en `t-body`, la fila con nivel, minutos y herramientas en `t-small`, luego `VideoEmbed`, luego el cuerpo (`prose` con la escala), y al final siempre `GuideCta`, con título, texto y el botón de `primaryCta()`.
- El script del botón Copiar va inline en `GuideLayout`: `navigator.clipboard.writeText(pre.innerText)`, y cambia el texto a `t(lang,'guide.copied')` durante 2 s. El texto inicial del botón es `t(lang,'guide.copy')`.

- [ ] **Step 1: Escribir los tests que fallan.**
  - `videoEmbed('https://youtu.be/abc','youtube')` devuelve `{kind:'iframe', src:'https://www.youtube-nocookie.com/embed/abc'}`.
  - `videoEmbed('https://www.instagram.com/reel/x/','instagram')` devuelve `{kind:'link', href:'https://www.instagram.com/reel/x/'}`.
- [ ] **Step 2: Correr** `pnpm test src/utils/video`. Resultado esperado: FAIL.
- [ ] **Step 3: Implementar** `videoEmbed`, las páginas, el layout y los componentes. `getStaticPaths` usa `visibleGuides(all, lang, import.meta.env.DEV)` y llama `assertPublishable` en cada guía.
- [ ] **Step 4: Correr.** `pnpm test`, luego `pnpm build`. Resultado esperado: PASS, y como no hay guías publicadas no se generan páginas de detalle. `dist/guias/index.html` existe y muestra un estado vacío con `t(lang,'guide.empty')`.
- [ ] **Step 5: Revisar en el navegador** con `pnpm dev`, en `/guias/ejemplo/` y `/en/guides/example/`:
  - Se ve el paso con su número grande.
  - El prompt se copia.
  - Antes y después quedan en dos columnas.
  - La invitación final aparece.
  - Funciona en ambos temas y a 375 px.
- [ ] **Step 6: Commit.** `feat: bilingual guide pages`

### Task 7: Landing bilingüe

**Files:**
- Create: `src/components/landing/Landing.astro`. Recibe `{ lang }` y arma las secciones en este orden: Hero, Problem, Service, About, Cases, Projects, Guides, Experience, Faq, FinalCta.
- Create: `src/components/landing/SectionBlock.astro`. Props: `{ n: string; title: string; id?: string }`, y slots `default` (contenido) y `side` (extra opcional bajo el título).
- Create: `src/components/landing/Hero.astro`, `Availability.astro`, `Problem.astro`, `Service.astro`, `About.astro`, `Cases.astro`, `Projects.astro`, `Guides.astro`, `Experience.astro`, `Faq.astro`, `FinalCta.astro`
- Modify: `src/pages/index.astro`. Usa `<PageLayout lang="es"><Landing lang="es" /></PageLayout>`.
- Create: `src/pages/en/index.astro`. Hace lo mismo con `"en"`.
- Create: `scripts/check-dist.mjs`. Recorre `dist/**/*.html` y termina con código 1 si encuentra `[por definir]`, `[verificar]`, `[N]`, `[trimestre]` o `>TODO`. Se agrega el script `"check:dist": "node scripts/check-dist.mjs"`.

**Interfaces:**
- Consumes: `availabilityView`, `isFilled`, `pickLang` (Task 3); `visibleGuides`, `GuideCard` (Tasks 4 y 6); `t` (Task 2); las colecciones `projects` (las `featured`, hasta 3), `cv` (`kind: 'experience'`, las 4 más recientes por `start`) y `cases` (`publish`, del idioma de la página, ordenadas por `order`).
- Reglas de cada sección:

  | Sección | Regla |
  |---|---|
  | Hero | Muestra `Availability` solo si `availabilityView` no es `null` |
  | Service | Muestra la línea de duración e inversión solo si `isFilled` en ambos datos |
  | About | Muestra la foto si `isFilled(site.photo)`. Si no, un bloque de 4:5 con las iniciales «JR» en `t-big` |
  | Cases | La sección y el enlace «Casos» del menú se ocultan si no hay casos publicados |
  | Guides | Se oculta si no hay guías visibles. Muestra hasta 3 filas |

- Textos: en ES, los del mockup palabra por palabra. En EN, una adaptación. Todo pasa por `src/i18n/*.json` o `faq.json`/`services.json`, nunca escrito directo en los componentes.

- [ ] **Step 1: Escribir `scripts/check-dist.mjs`** y correr `pnpm build && pnpm check:dist`. Resultado esperado: PASS, porque la portada vieja no tiene corchetes. Esto sirve para probar el script.
- [ ] **Step 2: Implementar** `SectionBlock`, `Hero` y `Availability`, y montar `Landing` en `/` y `/en/`.
- [ ] **Step 3: Implementar** el resto de las secciones.
- [ ] **Step 4: Correr** `pnpm build && pnpm check:dist`. Resultado esperado: PASS.
  - `dist/index.html` contiene «No te vendo IA si no la necesitas.» y `dist/en/index.html` contiene `lang="en"`.
  - Con `free:null` no aparece «Disponibilidad». Con `free:2` y periodo lleno, sí aparece y se ven 1 cuadro lleno y 2 vacíos.
- [ ] **Step 5: Revisar en el navegador** en `pnpm dev`: `/` y `/en/` a 375 y 1280 px, en tema claro y oscuro. Comparar contra el mockup B: columna lateral de 240 px, solo los tamaños de la escala y el acento esmeralda.
- [ ] **Step 6: Commit.** `feat: bilingual service landing`

### Task 8: Menú, pie de página y limpieza

**Files:**
- Modify: `src/components/nav/Navbar.astro`.
  - Menú: `#servicio`, `#casos` (solo si hay casos), `/guias/`, Apps ↗, `/cv`, el selector ES/EN y el `ThemeToggle`. Las rutas, anclas y etiquetas se calculan según `lang` con `t()`.
  - Botón: `cta.book`.
  - El selector ES/EN usa `altLangPath` con el conjunto de rutas generadas. Ese conjunto se arma con las guías visibles más `/` y `/en/`.
- Modify: `src/components/Footer.astro`. Agregar enlaces a `/blog`, `/uses`, `/videos` (si hay videos) y `/decisions`, con etiquetas traducidas.
- Delete: `src/components/home/Services.astro`, `FeaturedVideos.astro`, `Hero.astro`, `ContactCTA.astro`, `FeaturedProjects.astro`, pero solo si `rg` confirma que ya nadie los importa.
- Modify: `src/components/ui/AvailabilityBadge.astro`. Borrarlo o adaptarlo a `availabilityView`, según si se sigue usando.

**Interfaces:**
- Consumes: `t`, `altLangPath`, `langFromUrl` (Task 2); `guideUrl`, `visibleGuides` (Task 4).

- [ ] **Step 1: Implementar** el menú y el pie de página, y borrar los componentes huérfanos.
- [ ] **Step 2: Correr** `pnpm build && pnpm check:dist && pnpm test`. Resultado esperado: todo PASS.
- [ ] **Step 3: Revisar en el navegador.**
  - En `/`, el selector EN lleva a `/en/`.
  - En una guía de ejemplo sin par en inglés, el selector lleva a `/en/`.
  - El menú se acomoda en el celular.
- [ ] **Step 4: Commit.** `feat: bilingual nav and footer; remove old home components`

### Task 9: Skill `jesusrtech-guia` y conexión con la fábrica semanal

**Files (fuera del repo):**
- Create: `~/.claude/skills/jesusrtech-guia/SKILL.md`
- Modify: `~/.claude/skills/jesusrtech-fabrica-semanal/SKILL.md`. Agregar el paso opcional «generar guías de la semana», que llama a `jesusrtech-guia` con cada guion o transcripción.

**Contenido fijo de la skill:**
- Frontmatter `description`. Se dispara con «haz la guía», «convierte este video en guía», «guía de la semana», o cuando hay un guion o transcripción de un reel.
- Entrada: un guion, una transcripción (.txt, .srt o .json de AssemblyAI) o ambos, y opcionalmente la URL del reel.
- Salida: escribe `src/content/guias/<slug>.md` (con `lang: es`) y `<slug>.en.md` (con `lang: en`) en `C:\Users\jesus\OneDrive\Documents\projects\jesusrtech.com`.
  - Ambas comparten `translationKey: <slug>` y llevan `publish: false`.
  - Siguen `src/content/guias/_plantillas/guia.md`. La skill lee la plantilla antes de escribir.
- Reglas:
  - Escribe un tutorial accionable, no la transcripción: entre 3 y 7 pasos, al menos un bloque `prompt` cuando aplique, `> [!resumen]` al inicio y `> [!check]` al final.
  - No inventa cifras ni resultados. Lo dudoso lo marca con `[verificar]`.
  - En EN adapta los ejemplos, no traduce palabra por palabra.
  - Nunca escribe `publish: true` y nunca hace commit ni publica.
  - Al terminar, avisa en una línea qué archivos creó y cuántos `[verificar]` dejó.

- [ ] **Step 1: Escribir la skill.** Usar la skill `skill-creator` como guía de formato.
- [ ] **Step 2: Probarla.** Correrla con un guion real de la fábrica, o con uno de muestra que dé Jesús.
  - Resultado esperado: dos archivos con `publish: false`.
  - `pnpm build` pasa y no genera sus páginas.
  - En `pnpm dev` se ven bien en `/guias/<slug>/` y en `/en/guides/<slug>/`.
- [ ] **Step 3: Agregar el paso** a la fábrica semanal.
- [ ] **Step 3b: Actualizar** `~/.claude/skills/jesusrtech-brand/SKILL.md` con el acento esmeralda (los valores de Global Constraints) y la escala de 7 tamaños. Así los videos y las diapositivas futuras usan la misma marca.
- [ ] **Step 4: Commit en el repo.** Solo si la prueba dejó cambios que deban quedarse. Las guías de prueba se borran o se dejan en `_ejemplo/`.

### Task 10: Verificación final

- [ ] **Step 1: Correr** `pnpm test && pnpm build && pnpm check:dist`. Resultado esperado: todo PASS.
- [ ] **Step 2: Auditoría de accesibilidad** con la herramienta `audit_live` de accesslint en `pnpm preview`, en `/`, `/en/` y una guía de ejemplo con `pnpm dev`. Resultado esperado: 0 errores de contraste o de nombres.
- [ ] **Step 3: Capturas** de `/` y `/en/` a 375 y 1280 px, en claro y en oscuro, para mostrárselas a Jesús.
- [ ] **Step 4: Push de la rama** y avisarle a Jesús. **No se hace merge a `main`** sin preguntarle.
