import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/*
 * Regras da identidade switch-lit (P0). Valem para strings em `className`
 * (inclusive dentro de cn()) e em `style`:
 * - cor literal (hex, rgb/rgba, hsl, oklch) fora dos arquivos de token (IDV-01);
 * - `outline-none` sem substituto em `focus-visible:` (A11Y-03);
 * - `100vh` / `h-screen` (MOB-01);
 * - `italic` (IDV-02: sem itálico);
 * - `opacity-*` (IDV-03: hierarquia sem opacidade).
 */
const CLASSE = "JSXAttribute[name.name='className']";
const ESTILO = "JSXAttribute[name.name='style']";
const COR_LITERAL = "/#[0-9a-fA-F]{3,8}\\b|rgba?\\(|hsla?\\(|oklch\\(/";

const regrasIdentidade = [
  {
    selector: `${CLASSE} Literal[value=${COR_LITERAL}]`,
    message: "Cor literal em className: use os tokens de app/globals.css (IDV-01).",
  },
  {
    selector: `${CLASSE} TemplateElement[value.raw=${COR_LITERAL}]`,
    message: "Cor literal em className: use os tokens de app/globals.css (IDV-01).",
  },
  {
    selector: `${ESTILO} Literal[value=${COR_LITERAL}]`,
    message: "Cor literal em style: use var(--color-*) (IDV-01).",
  },
  {
    selector: `${ESTILO} TemplateElement[value.raw=${COR_LITERAL}]`,
    message: "Cor literal em style: use var(--color-*) (IDV-01).",
  },
  {
    selector: `${CLASSE} Literal[value=/^(?!.*focus-visible:).*\\boutline-none\\b/]`,
    message: "outline-none sem substituto em focus-visible: (A11Y-03).",
  },
  {
    selector: `${CLASSE} Literal[value=/\\b(min-|max-)?h-screen\\b|100vh/]`,
    message: "Sem 100vh/h-screen: use svh, dvh ou lvh (MOB-01).",
  },
  {
    selector: `${ESTILO} Literal[value=/100vh/]`,
    message: "Sem 100vh: use svh, dvh ou lvh (MOB-01).",
  },
  {
    selector: `${CLASSE} Literal[value=/(^|\\s|:)italic(\\s|$)/]`,
    message: "Sem itálico (IDV-02).",
  },
  {
    selector: `${CLASSE} Literal[value=/(^|\\s|:)opacity-(\\d+|\\[)/]`,
    message: "Sem opacidade em texto e ícone: hierarquia vem de tamanho, peso e caixa (IDV-03).",
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": ["error", ...regrasIdentidade],
    },
  },
  {
    // Arquivos de token e geradores de imagem podem ter cor literal.
    files: [
      "components/koru/capa-granulada.tsx",
      "app/og/**",
      "lib/social/**",
      "app/**/opengraph-image.tsx",
    ],
    rules: {
      "no-restricted-syntax": "off",
    },
  },
  {
    // <img> é a escolha certa aqui (PERF-04): o Satori (ImageResponse) só
    // aceita <img>, e o grafismo SVG usa <picture>/<source> por breakpoint,
    // que next/image não cobre (e SVG não passa pelo otimizador).
    files: [
      "components/koru/grafismo-doppler.tsx",
      "lib/audio/capa-som.tsx",
      "lib/social/layouts.tsx",
      // PERF-03: substituto de next/image renderizado no servidor.
      "components/ui/imagem.tsx",
    ],
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
