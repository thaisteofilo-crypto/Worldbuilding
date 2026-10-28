import { chromium } from "@playwright/test"
const b = await chromium.launch()
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  await p.goto("http://localhost:3200" + (process.argv[2] || "/mundo"), { waitUntil: "networkidle" })
  const r = await p.evaluate(() => {
    const sel = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])'
    const out = {}
    for (const el of document.querySelectorAll(sel)) {
      if (el.hasAttribute("disabled") || el.closest("[inert]")) continue
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue
      if (getComputedStyle(el).visibility === "hidden") continue
      const z = el.closest("header,footer,nav,aside,article,main,section,[data-slot]")
      const k = z ? z.tagName + (z.getAttribute("aria-label") ? "[" + z.getAttribute("aria-label") + "]" : "") + (z.dataset?.slot ? "{" + z.dataset.slot + "}" : "") : "body"
      out[k] = (out[k] || 0) + 1
    }
    return out
  })
  console.log(w, JSON.stringify(r))
}
await b.close()
