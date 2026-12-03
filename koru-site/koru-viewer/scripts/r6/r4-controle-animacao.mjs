// R6 revisor R4: controle do detector de animação (sem reduce deve haver deslocamento; com reduce, não) + carrossel da home.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
for (const rm of ["no-preference", "reduce"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: rm })
  const p = await ctx.newPage()
  await p.goto(base + "/livro/01", { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(500)
  await p.getByRole("button", { name: "Sumário", exact: true }).click(); await p.waitForTimeout(40)
  const a = await p.evaluate(() => document.getAnimations().map((x) => { const kf = x.effect?.getKeyframes?.() ?? []; return (x.animationName || x.transitionProperty || "?") + ":" + [...new Set(kf.flatMap((k) => Object.keys(k)))].filter((k) => !/offset|easing|composite/.test(k)).join("/") + ":" + x.effect?.getTiming?.().duration }))
  console.log(rm, "sumário anims:", a.slice(0, 6))
  await p.goto(base + "/", { waitUntil: "networkidle", timeout: 240000 })
  const car = await p.evaluate(async () => { const sc = [...document.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowX)); const s0 = sc.map((e) => e.scrollLeft); await new Promise((r) => setTimeout(r, 10000)); return sc.map((e, i) => ({ el: e.tagName + "." + String(e.className).slice(0, 40), antes: s0[i], depois: e.scrollLeft, sb: getComputedStyle(e).scrollBehavior })) })
  console.log(rm, "carrossel 10s:", JSON.stringify(car))
  await ctx.close()
}
await b.close()
