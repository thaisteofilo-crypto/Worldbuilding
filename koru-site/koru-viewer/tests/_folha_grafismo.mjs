import { chromium } from "playwright"
const chaves = process.env.CH ? process.env.CH.split(",") : ["contos/amara","contos/oruku","contos/beku","contos/obaru","contos/kemdi","contos/temi","contos/orike","contos/temiku","contos/kairo","livro/01","livro/02","livro/03","livro/04","livro/epilogo","biblia/parte-01","biblia/parte-02","mundo","personagens/temiku"]
const html = `<body style="margin:0;background:#f9f9f7;display:grid;grid-template-columns:repeat(6,200px);gap:12px;padding:12px;font:11px sans-serif">${chaves.map(c=>`<div><img src="http://localhost:3200/grafismo/${c}.r0.75.m0.svg?v=x${Date.now()}" style="width:200px;height:266px;border-radius:12px;display:block;object-fit:cover"><div>${c}</div></div>`).join("")}</body>`
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1300,height:900}})
await p.setContent(html); await p.waitForLoadState("networkidle"); await p.waitForTimeout(1500)
await p.screenshot({path: process.argv[2], fullPage:true}); await b.close()
