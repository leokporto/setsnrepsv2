// Gera src/styles/tokens.css a partir de docs/design/tokens.json.
import { readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../../../docs/design/tokens.json', import.meta.url)
const t = JSON.parse(readFileSync(root, 'utf8'))
const colors = (c) => Object.entries(c).map(([k, v]) => `  --ui-${k}: ${v};`).join('\n')
const scheme = (name) => `  color-scheme: ${name};\n${colors(t.color[name])}`
// Evita utilitários como "text-text": no Tailwind os papéis de texto viram fg e muted.
const alias = { text: 'fg', 'text-muted': 'muted' }
const indent = (s) => s.replace(/^/gm, '  ')

const css = `/* Gerado por scripts/tokens.mjs. Edite docs/design/tokens.json. */
:root {
${scheme('light')}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='nord-light']) {
${indent(scheme('dark'))}
  }
}
:root[data-theme='nord-dark'] {
${scheme('dark')}
}

@theme inline {
  --color-*: initial;
  --color-transparent: transparent;
  --color-current: currentColor;
${Object.keys(t.color.light).map((k) => `  --color-${alias[k] ?? k}: var(--ui-${k});`).join('\n')}
  --font-sans: ${t.font.sans};
${Object.entries(t.type).map(([k, v]) => `  --text-${k}: ${v.size / 16}rem;\n  --text-${k}--line-height: ${v.line / 16}rem;\n  --text-${k}--font-weight: ${v.weight};`).join('\n')}
${Object.entries(t.radius).map(([k, v]) => `  --radius-${k}: ${v}px;`).join('\n')}
  --shadow-pop: ${t.shadow.pop};
  --ease-ui: ${t.motion.ease};
  --breakpoint-desktop: ${t.layout['desktop-from'] / 16}rem;
  --spacing-sidebar: ${t.layout.sidebar}px;
  --spacing-content: ${t.layout.content}px;
  --spacing-aside: ${t.layout.aside}px;
  --spacing-tabbar: ${t.layout.tabbar}px;
  --spacing-touch: ${t.layout['touch-min']}px;
  --spacing-setrow: ${t.layout['set-row']}px;
}
`
writeFileSync(new URL('../src/styles/tokens.css', import.meta.url), css)
