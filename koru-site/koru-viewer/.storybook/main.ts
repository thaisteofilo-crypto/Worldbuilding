import type { StorybookConfig } from "@storybook/nextjs-vite"
import fs from "node:fs"
import path from "node:path"
import type { Plugin } from "vite"

/*
 * Storybook da identidade Korú: fundamentos (tipografia, cores, raios),
 * grafismos e componentes de components/. Stories em stories/.
 */

/*
 * components/koru/grafismo-doppler.tsx pede o SVG à rota do Next
 * /grafismo/<chave>.svg. No Storybook a mesma rota (app/grafismo/[...chave]/
 * route.ts) roda pelo servidor do Vite, então as capas aparecem nas stories.
 * No build estático, ver grafismosEstaticos() abaixo.
 */
function rotaGrafismo(): Plugin {
  return {
    name: "koru-rota-grafismo",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost")
        if (!url.pathname.startsWith("/grafismo/")) return next()
        try {
          const mod = await server.ssrLoadModule("/app/grafismo/[...chave]/route.ts")
          const chave = url.pathname.slice("/grafismo/".length).split("/").map(decodeURIComponent)
          const resposta: Response = await mod.GET(new Request(url), { params: Promise.resolve({ chave }) })
          res.statusCode = resposta.status
          resposta.headers.forEach((v, k) => res.setHeader(k, v))
          res.end(Buffer.from(await resposta.arrayBuffer()))
        } catch (erro) {
          next(erro)
        }
      })
    },
  }
}

/*
 * Build estático (SB-01: 0 capas vazias): emite em storybook-static/grafismo/
 * os SVGs que as stories pedem, gerados pela mesma rota do Next. A lista vem
 * de .storybook/grafismos.json, gravada contra o `storybook dev` com
 *   node scripts/storybook-verificar.mjs --larguras=390,1440 --grafismos=.storybook/grafismos.json
 * Story nova com outra capa: rode de novo (o verificador acusa "capa vazia"
 * no build estático quando falta alguma).
 */
function grafismosEstaticos(): Plugin {
  return {
    name: "koru-grafismos-estaticos",
    apply: "build",
    async generateBundle() {
      const raiz = process.cwd()
      const lista = path.join(raiz, ".storybook", "grafismos.json")
      if (!fs.existsSync(lista)) return
      // Cada capa sai nas 4 camadas (inteira, g0, gn, gp): a story pode pedir qualquer uma.
      const urls = [
        ...new Set(
          (JSON.parse(fs.readFileSync(lista, "utf8")) as string[]).flatMap((u) => {
            const base = u.replace(/(\.(g0|gn|gp))?\.svg$/, "")
            return ["", ".g0", ".gn", ".gp"].map((c) => `${base}${c}.svg`)
          })
        ),
      ]
      const { createServer } = await import("vite")
      const srv = await createServer({
        root: raiz,
        configFile: false,
        logLevel: "silent",
        appType: "custom",
        server: { middlewareMode: true, hmr: false, watch: null },
        resolve: { alias: [{ find: /^@\//, replacement: raiz + "/" }] },
      })
      try {
        const mod = await srv.ssrLoadModule("/app/grafismo/[...chave]/route.ts")
        for (const u of urls) {
          const chave = u.slice("/grafismo/".length).split("/")
          const r: Response = await mod.GET(new Request("http://localhost" + u), { params: Promise.resolve({ chave }) })
          if (!r.ok) continue
          this.emitFile({ type: "asset", fileName: u.slice(1), source: new Uint8Array(await r.arrayBuffer()) })
        }
      } finally {
        await srv.close()
      }
    },
  }
}

const config: StorybookConfig = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(ts|tsx)"],
  framework: { name: "@storybook/nextjs-vite", options: {} },
  staticDirs: ["../public"],
  core: { disableTelemetry: true },
  /*
   * Server Actions do admin (app/admin/_lib/acoes*.ts): no navegador do
   * Storybook o módulo real levaria requireAdmin, Supabase e next/server.
   * As stories usam mocks/ (respostas de "sem servidor"), dev e build.
   */
  viteFinal: (vite) => ({
    ...vite,
    resolve: {
      ...vite.resolve,
      alias: [
        { find: /^@\/app\/admin\/_lib\/acoes-audio$/, replacement: path.resolve(process.cwd(), ".storybook/mocks/acoes-audio.ts") },
        { find: /^@\/app\/admin\/_lib\/acoes$/, replacement: path.resolve(process.cwd(), ".storybook/mocks/acoes.ts") },
        ...(Array.isArray(vite.resolve?.alias)
          ? vite.resolve.alias
          : Object.entries(vite.resolve?.alias ?? {}).map(([find, replacement]) => ({ find, replacement: replacement as string }))),
      ],
    },
    plugins: [...(vite.plugins ?? []), rotaGrafismo(), grafismosEstaticos()],
    // .next* (dev da Next no exFAT) some e reaparece e derruba o watcher do Vite.
    server: {
      ...vite.server,
      watch: { ...vite.server?.watch, ignored: ["**/.next*/**", "**/storybook-static/**", "**/test-results/**"] },
    },
  }),
}

export default config
