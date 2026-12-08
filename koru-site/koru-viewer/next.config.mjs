import path from "path"
import { fileURLToPath } from "url"
import bundleAnalyzer from "@next/bundle-analyzer"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const isProd = process.env.NODE_ENV === "production"

/*
 * Host do Supabase sempre derivado de NEXT_PUBLIC_SUPABASE_URL (SEG-03):
 * nada de hostname fixo. Sem a variável (dev offline), a CSP fica só em 'self'.
 */
function hostSupabase() {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host || null
  } catch {
    return null
  }
}
const SUPABASE_HOST = hostSupabase()
const supabaseOrigin = SUPABASE_HOST ? `https://${SUPABASE_HOST}` : ""
// Uploads TUS de áudio vão direto ao host de storage do projeto.
const storageOrigin = SUPABASE_HOST ? `https://${SUPABASE_HOST.replace(".supabase.co", ".storage.supabase.co")}` : ""
const supabaseWs = SUPABASE_HOST ? `wss://${SUPABASE_HOST}` : ""

const csp = [
  "default-src 'self'",
  // Next injeta scripts inline de hidratação; 'unsafe-eval' só em dev (HMR).
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  `img-src 'self' data: blob: ${supabaseOrigin}`.trim(),
  `media-src 'self' blob: ${supabaseOrigin}`.trim(),
  `connect-src 'self' ${supabaseOrigin} ${storageOrigin} ${supabaseWs}`.trim(),
  "worker-src 'self'", // sem Worker/blob worker no código (blob: só em img-src e media-src)
  "manifest-src 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com " + supabaseOrigin,
  isProd ? "upgrade-insecure-requests" : "",
  "report-uri /api/e?csp=1",
  "report-to csp",
]
  .filter(Boolean)
  .join("; ")

// Módulos pequenos usados por quase toda entrada do cliente (ver webpack() abaixo).
// O caminho é normalizado para "/" antes do teste (Windows usa "\").
const BASE_COMPARTILHADA = new RegExp(
  [
    "/components/ui/button\\.tsx$",
    "/koru-viewer/lib/utils\\.ts$",
    "/node_modules/(@radix-ui/react-(slot|compose-refs)|class-variance-authority|clsx)/",
    "/node_modules/@phosphor-icons/react/dist/lib/",
    "/node_modules/next/dist/(shared/lib/(lazy-dynamic|app-dynamic|router/utils|utils\\.js)|api/app-dynamic|client/(app-dir/link|use-merged-ref)|server/app-render/(async-local-storage|work-async-storage))",
  ].join("|")
)

/*
 * PERF-01/PERF-02: o NextFontManifestPlugin do Next procura o loader de
 * fontes por "/next-font-loader/index.js?", com barra normal. No Windows o
 * caminho vem com "\\" e o manifesto sai vazio: nenhuma fonte da marca
 * ganha <link rel="preload"> e o texto espera o CSS para pedir os woff2.
 * Este plugin refaz o manifesto com o caminho normalizado, só quando o
 * original saiu vazio (no Linux/Vercel ele não faz nada).
 */
class ManifestoDeFontes {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack
    compiler.hooks.make.tap("koru-manifesto-fontes", (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: "koru-manifesto-fontes", stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONS + 1 },
        () => {
          const nome = "server/next-font-manifest.json"
          const atual = compilation.getAsset(nome)
          if (!atual) return
          const m = JSON.parse(atual.source.source().toString())
          if (Object.keys(m.app).length) return
          const base = path.dirname(path.join(__dirname, "app")) + path.sep
          const visitar = (mod, grupo) => {
            const req = (mod?.request ?? "").replace(/\\/g, "/")
            if (!req.includes("/next-font-loader/index.js?") || !mod.buildInfo?.assets) return
            const fontes = Object.keys(mod.buildInfo.assets).filter((f) => /\.(woff2?|eot|ttf|otf)$/.test(f))
            if (!fontes.length) return
            if (fontes.some((f) => f.includes("-s"))) m.appUsingSizeAdjust = true
            const chave = (base + grupo.name).replace(/[\\/]/g, path.sep)
            const lista = (m.app[chave] ??= [])
            for (const f of fontes) if (/\.p\.(woff2?|eot|ttf|otf)$/.test(f) && !lista.includes(f)) lista.push(f)
          }
          for (const grupo of compilation.chunkGroups) {
            if (!grupo.name?.startsWith("app/")) continue
            for (const chunk of grupo.chunks) {
              for (const mod of compilation.chunkGraph.getChunkModulesIterable(chunk)) {
                visitar(mod, grupo)
                for (const sub of mod.modules ?? []) visitar(sub, grupo)
              }
            }
          }
          const json = JSON.stringify(m)
          compilation.updateAsset(nome, new sources.RawSource(json))
          const edge = "server/next-font-manifest.js"
          if (compilation.getAsset(edge)) {
            compilation.updateAsset(edge, new sources.RawSource(`self.__NEXT_FONT_MANIFEST=${JSON.stringify(json)}`))
          }
        },
      )
    })
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build isolado para medição (PERF-01): NEXT_DIST_DIR=.next/perf não colide
  // com o .next do servidor de desenvolvimento compartilhado.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // next dev: libera abrir pelo IP da rede local (celular, outro navegador).
  allowedDevOrigins: ["192.168.15.6", "127.0.0.1"],
  // E2E no next dev: KORU_SEM_INDICADOR=1 tira o indicador do canto, que
  // cobre links no celular (ADM-03). Sem a variável, o padrão do Next fica.
  ...(process.env.KORU_SEM_INDICADOR === "1" ? { devIndicators: false } : {}),
  compress: true,
  poweredByHeader: false,
  // Os textos são lidos do disco em tempo de execução (lib/content.ts); o
  // rastreio automático fica desligado ali e o conteúdo entra por aqui.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*.md", "./public/og-fonts/**/*"],
    // Estúdio: os .md de criacao/ (raiz do repo). content/criacao é a cópia do
    // prebuild (scripts/copiar-criacao.mjs); ../../criacao vale quando o
    // rastreio alcança a raiz do repositório.
    "/estudio/**": ["./content/criacao/**/*.md", "./content/criacao/datas.json", "../../criacao/**/*.md"],
  },
  productionBrowserSourceMaps: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: SUPABASE_HOST
      ? [{ protocol: "https", hostname: SUPABASE_HOST, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  experimental: {
    optimizePackageImports: [
      "@phosphor-icons/react",
      "radix-ui",
      "@tiptap/react",
      "@tiptap/starter-kit",
      "@tiptap/pm",
      "@tiptap/markdown",
      "@tiptap/extension-table",
      "@tiptap/extension-table-cell",
      "@tiptap/extension-table-header",
      "@tiptap/extension-table-row",
    ],
  },
  turbopack: {
    root: __dirname,
  },
  /*
   * PERF-03: o splitChunks do Next só separa módulos compartilhados acima de
   * 20 KB; abaixo disso eles são copiados em cada entrada. Button + Slot +
   * cva + cn, o next/link e o carregador de next/dynamic apareciam 3 ou 4
   * vezes no JS inicial do leitor (um por error.tsx/not-found.tsx/layout).
   * Aqui vão para um chunk só, baixado uma vez. Só no cliente de produção.
   */
  webpack(config, { isServer, dev }) {
    if (!isServer && process.platform === "win32") config.plugins.push(new ManifestoDeFontes())
    // PERF-03: só os pesos de ícone que o site usa (scripts/phosphor-pesos-loader.cjs).
    config.module.rules.push({
      test: /[\\/]@phosphor-icons[\\/]react[\\/]dist[\\/]defs[\\/][^\\/]+\.js$/,
      enforce: "pre",
      use: [path.join(__dirname, "scripts", "phosphor-pesos-loader.cjs")],
    })
    const grupos = config.optimization?.splitChunks?.cacheGroups
    if (!isServer && !dev && grupos) {
      grupos.koruBase = {
        name: "koru-base",
        // Só módulos de entradas iniciais do App Router: com "all", módulos
        // que só os chunks assíncronos usam eram puxados para este chunk,
        // que é baixado em toda primeira carga.
        // A entrada "main" do roteador de pages (só /404 e /_error) também é
        // inicial: sem este filtro, os utilitários de rota dela (~14 KB gzip)
        // vinham para cá e eram baixados em toda rota do App Router.
        chunks: (chunk) => chunk.canBeInitial() && !/^(main|pages\/|polyfills|react-refresh)/.test(chunk.name ?? ""),
        priority: 35,
        enforce: true,
        reuseExistingChunk: true,
        test: (m) => BASE_COMPARTILHADA.test((m.nameForCondition?.() || "").replace(/\\/g, "/")),
      }
    }
    return config
  },
  // Índices sem página própria levam à seção do Mundo (MUN-03).
  async redirects() {
    return [
      { source: "/biblia", destination: "/mundo#biblia", permanent: false },
      // Perguntas ao mundo agora abre a conversa completa (dez/26). As páginas de cada pergunta (/perguntas-ao-mundo/[id]) seguem no ar.
      { source: "/perguntas-ao-mundo", destination: "/conversar", permanent: false },
      { source: "/personagens", destination: "/mundo#personagens", permanent: false },
      // Links antigos "capitulo-01" levam ao capítulo numerado (SEG-03 testa essa rota).
      { source: "/livro/capitulo-:n(\\d+)", destination: "/livro/:n", permanent: true },
    ]
  },
  async headers() {
    const securityHeaders = [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Reporting-Endpoints", value: 'csp="/api/e?csp=1"' },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          ...(isProd
            ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
            : []),
        ],
      },
      {
        // Ingestão e revalidação nunca ficam em cache.
        source: "/api/:path(e|revalidate)",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
      {
        // SEG-03: rotas de login ficam fora do proxy e respondem com
        // Set-Cookie; nunca entram em cache de CDN.
        source: "/api/auth/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
      {
        source: "/auth/callback",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ]

    // Aggressive immutable caching só em produção. Em dev quebra o HMR
    // e faz o browser servir chunks JS antigos (stale).
    if (!isProd) return securityHeaders

    return [
      ...securityHeaders,
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/:all*(svg|jpg|jpeg|png|gif|webp|avif|ico|woff|woff2|ttf|otf)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ]
  },
}

// `npm run analyze` (PERF-03): relatório dos chunks em .next/analyze.
const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true", openAnalyzer: false })

export default withBundleAnalyzer(nextConfig)
