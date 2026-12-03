// R6 · E3 rodada 2 (BP-01): abre /entrar 10 vezes a 1440 e a 390 e conta pageerror/console.error.
import { chromium } from "playwright"
const BASE = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
for (const w of [1440, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  const erros = []
  p.on("pageerror", (e) => erros.push("pageerror " + e.message.slice(0, 200)))
  p.on("console", (m) => m.type() === "error" && erros.push("console " + m.text().slice(0, 200)))
  for (let i = 0; i < 10; i++) {
    await p.goto(BASE + "/entrar" + (i % 2 ? "?criar=1" : ""), { waitUntil: "networkidle" })
    await p.waitForTimeout(400)
  }
  console.log(w, "erros:", erros.length, erros.slice(0, 5))
  await p.close()
}
await b.close()
