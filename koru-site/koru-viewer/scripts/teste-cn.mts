/*
 * PERF-03: o `cn` de lib/utils.ts troca o tailwind-merge (8 KB gzip a menos
 * no JS inicial). Este teste confere que o resultado é o mesmo: junta todas
 * as classes escritas no código, e para cada par com as mesmas variantes
 * compara `cn("a b")` com o tailwind-merge configurado com a escala do
 * @theme. Sai com código 1 se algum par divergir.
 *
 *   npx jiti scripts/teste-cn.mts
 */
import fs from "node:fs"
import path from "node:path"
import { extendTailwindMerge } from "tailwind-merge"
import { cn } from "../lib/utils"

const referencia = extendTailwindMerge({
  extend: {
    theme: {
      text: ["caps", "caps-lg", "caption", "hero", "marca", "nav", "nav-sheet", "obra", "read", "read-lg", "section", "section-lg", "title", "title-lg", "ui", "leitura", "leitura-rotulo", "leitura-nota", "leitura-lede", "leitura-sub", "leitura-secao", "leitura-titulo"],
      radius: ["sm", "md", "lg"],
      shadow: ["float", "pill", "pill-hover", "sheet", "marcado", "erro"],
    },
  },
})

const raiz = path.resolve(import.meta.dirname, "..")
const classes = new Set<string>()
const ler = (dir: string) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name)
    if (f.isDirectory()) ler(p)
    else if (/\.tsx?$/.test(f.name)) {
      const s = fs.readFileSync(p, "utf8")
      for (const m of s.matchAll(/["'`]([^"'`\n]*)["'`]/g))
        for (const t of m[1].split(/\s+/)) if (/^[!a-z\-[*@][^\s${}]*$/i.test(t) && t.length < 100) classes.add(t)
    }
  }
}
for (const d of ["app", "components", "lib", "hooks"]) ler(path.join(raiz, d))

// Só as classes que o tailwind-merge reconhece (as outras passam iguais nos dois).
const conhecidas = [...classes].filter((c) => referencia(`${c} ${c}`) === c)
const variante = (c: string) => {
  let prof = 0
  let corte = -1
  for (let i = 0; i < c.length; i++) {
    if (c[i] === "[" || c[i] === "(") prof++
    else if (c[i] === "]" || c[i] === ")") prof--
    else if (c[i] === ":" && prof === 0) corte = i
  }
  return c.slice(0, corte + 1)
}
const porVariante = new Map<string, string[]>()
for (const c of conhecidas) porVariante.set(variante(c), [...(porVariante.get(variante(c)) ?? []), c])

let pares = 0
const erros: string[] = []
for (const lista of porVariante.values()) {
  for (const a of lista)
    for (const b of lista) {
      if (a === b) continue
      pares++
      const s = `${a} ${b}`
      const esperado = referencia(s)
      const obtido = cn(s)
      if (esperado !== obtido) erros.push(`"${s}": tailwind-merge "${esperado}", cn "${obtido}"`)
    }
}
console.log(`${conhecidas.length} classes, ${pares} pares, ${erros.length} divergências`)
for (const e of erros.slice(0, 80)) console.log("  " + e)
process.exit(erros.length ? 1 : 0)
