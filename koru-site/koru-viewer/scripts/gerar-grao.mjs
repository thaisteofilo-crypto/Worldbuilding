// Gera public/grafismos/grao.png: tile 256x256 de ruído monocromático com alfa,
// para sobrepor ao grafismo no next/og (Satori/resvg não aplicam feTurbulence).
// Determinístico (sem Math.random). Uso: node scripts/gerar-grao.mjs
import { deflateSync } from "node:zlib"
import { mkdirSync, writeFileSync } from "node:fs"

const N = 256
let s = 20261028
const rnd = () => {
  s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0
  s = Math.imul(s ^ (s >>> 13), 3266489909) >>> 0
  s = (s ^ (s >>> 16)) >>> 0
  return s / 2 ** 32
}
// grão fino: soma de dois sorteios (sino), claro ou escuro, alfa baixo
const raw = Buffer.alloc(N * (N * 4 + 1))
for (let y = 0; y < N; y++) {
  raw[y * (N * 4 + 1)] = 0
  for (let x = 0; x < N; x++) {
    const v = (rnd() + rnd()) / 2
    const claro = v > 0.5
    const forca = Math.abs(v - 0.5) * 2
    const o = y * (N * 4 + 1) + 1 + x * 4
    raw[o] = raw[o + 1] = raw[o + 2] = claro ? 255 : 0
    raw[o + 3] = Math.round(forca * 255)
  }
}
const crcT = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = (b) => {
  let c = 0xffffffff
  for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (t, d) => {
  const l = Buffer.alloc(4)
  l.writeUInt32BE(d.length)
  const td = Buffer.concat([Buffer.from(t), d])
  const c = Buffer.alloc(4)
  c.writeUInt32BE(crc(td))
  return Buffer.concat([l, td, c])
}
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(N, 0)
ihdr.writeUInt32BE(N, 4)
ihdr[8] = 8
ihdr[9] = 6
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
])
mkdirSync("public/grafismos", { recursive: true })
writeFileSync("public/grafismos/grao.png", png)
console.log("public/grafismos/grao.png", png.length, "bytes")
