// Revisor UI/heurísticas R7 r1. Uso: node medir-ui.cjs (de koru-viewer)
const { chromium } = require(process.cwd() + "/node_modules/playwright");
const path = require("path");
const OUT = path.resolve(__dirname, "..");
const fs = require("fs");
const URL = "http://localhost:3210/mundo";
const res = {};
function dir(id){ const d = path.join(OUT,id); fs.mkdirSync(d,{recursive:true}); return d; }
(async () => {
  const b = await chromium.launch();
  for (const [w,h] of [[390,844],[1440,900]]) {
    const ctx = await b.newContext({ viewport:{width:w,height:h}, hasTouch: w<500, isMobile: w<500 });
    const p = await ctx.newPage(); p.setDefaultTimeout(60000);
    const cons = [];
    p.on("console", m => { if (m.type()==="error"||/hydrat/i.test(m.text())) cons.push(m.type()+": "+m.text().slice(0,200)); });
    await p.addInitScript(() => { window.__cls=0; new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls+=e.value}).observe({type:"layout-shift",buffered:true}); });
    await p.goto(URL,{waitUntil:"domcontentloaded",timeout:120000});
    await p.waitForTimeout(1500);
    const r = {};
    // CBI
    r.cbi = await p.evaluate(() => {
      const cards = [...document.querySelectorAll('[data-slot=biblia-cards] [data-slot=card]')];
      return cards.map(c => {
        const as = c.querySelectorAll("a"); const a = as[0];
        const h = c.querySelector("h3"); const d = c.querySelector("[data-slot=card-description]");
        const cs = getComputedStyle(c);
        const inter = c.querySelectorAll("a,button,input,summary,select,textarea,[tabindex]").length;
        return { titulo: h?.textContent, nA: as.length, inter, href: a?.getAttribute("href"),
          desc: d?.textContent, descLen: d?.textContent.length, destaque: c.dataset.destaque||null,
          rotulo: c.querySelector("p:not([data-slot])")?.textContent || null,
          w: Math.round(c.getBoundingClientRect().width), ulW: Math.round(c.closest("ul").getBoundingClientRect().width),
          bg: cs.backgroundColor, border: cs.borderTopColor+" "+cs.borderTopWidth, radius: cs.borderRadius, shadow: cs.boxShadow,
          hFont: h && getComputedStyle(h).fontFamily.split(",")[0]+" "+getComputedStyle(h).fontWeight+" "+getComputedStyle(h).fontSize+" wrap:"+getComputedStyle(h).textWrap,
          dFont: d && getComputedStyle(d).fontFamily.split(",")[0]+" "+getComputedStyle(d).fontSize+" wrap:"+getComputedStyle(d).textWrap,
          aDeco: a && getComputedStyle(a).textDecorationLine, after: a && getComputedStyle(a,"::after").position+" "+getComputedStyle(a,"::after").inset };
      });
    });
    // 5 pontos em cada card
    const n = r.cbi.length; r.clicks = [];
    for (let i=0;i<n;i++){
      for (const pt of ["tl","tr","bl","br","c"]) {
        await p.goto(URL,{waitUntil:"domcontentloaded",timeout:120000}); await p.waitForTimeout(300);
        const card = p.locator('[data-slot=biblia-cards] [data-slot=card]').nth(i);
        await card.scrollIntoViewIfNeeded();
        const bb = await card.boundingBox();
        const pos = {tl:[8,8],tr:[bb.width-8,8],bl:[8,bb.height-8],br:[bb.width-8,bb.height-8],c:[bb.width/2,bb.height/2]}[pt];
        await card.click({position:{x:pos[0],y:pos[1]}}).catch(e=>{});
        await p.waitForTimeout(600);
        r.clicks.push({i,pt,ok: !p.url().endsWith("/mundo"), url:p.url().replace("http://localhost:3210","")});
      }
      if (w>500) break; // só repete todos em 390; 1440 só 1º card (tempo)
    }
    await p.goto(URL,{waitUntil:"domcontentloaded",timeout:120000}); await p.waitForTimeout(800);
    // hover/foco CBI-04
    const c1 = p.locator('[data-slot=biblia-cards] [data-slot=card]').nth(1);
    await c1.scrollIntoViewIfNeeded();
    const st = async () => c1.evaluate(e=>{const s=getComputedStyle(e);const r=e.getBoundingClientRect();return {bg:s.backgroundColor,outline:s.outlineStyle+" "+s.outlineWidth+" "+s.outlineColor,shadow:s.boxShadow,rect:[r.x,r.y,r.width,r.height].map(Math.round)}});
    r.repouso = await st(); await c1.screenshot({path:path.join(dir("M7-CBI-04"),`repouso-${w}.png`)});
    if (w>500){ await c1.hover(); await p.waitForTimeout(400); r.hover = await st(); await c1.screenshot({path:path.join(dir("M7-CBI-04"),`hover-${w}.png`)}); await p.mouse.move(0,0); }
    await c1.locator("a").focus(); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab"); await p.waitForTimeout(300);
    r.foco = await st(); await c1.screenshot({path:path.join(dir("M7-CBI-04"),`foco-${w}.png`)});
    // Regras
    r.cre = await p.evaluate(() => {
      const lis = [...document.querySelectorAll('#regras ol > li')];
      return lis.map(li => { const c=li.querySelector("[data-slot=card]"); const h=li.querySelector("h3"); const num=li.querySelector("span[aria-hidden]");
        const res=li.querySelector("h3 + p"); const det=li.querySelector("details"); const sum=det?.querySelector("summary");
        const cr=c.getBoundingClientRect();
        return { id: li.id, num: num?.textContent, numFs: num&&getComputedStyle(num).fontSize, numTab: num&&getComputedStyle(num).fontVariantNumeric,
          numX: num&&Math.round(num.getBoundingClientRect().x-cr.x), numY: num&&Math.round(num.getBoundingClientRect().y-cr.y),
          hFs: getComputedStyle(h).fontSize, hFont: getComputedStyle(h).fontFamily.split(",")[0]+" "+getComputedStyle(h).fontWeight+" wrap:"+getComputedStyle(h).textWrap,
          titulo: h.innerText, tituloPonto: /\.$/.test(h.innerText.trim()), hTop: Math.round(h.getBoundingClientRect().top-cr.top), hX: Math.round(h.getBoundingClientRect().x-cr.x),
          resumo: res?.textContent||null, resumoLen: res?.textContent.length||0, altura: Math.round(cr.height), open: det?.open, rotuloSum: sum?.innerText||sum?.textContent,
          sumVisivel: sum && [...sum.querySelectorAll("span")].filter(s=>!s.classList.contains("sr-only")).map(s=>getComputedStyle(s,"::before").content).join("|"),
          clamp: getComputedStyle(h).webkitLineClamp, bg: getComputedStyle(c).backgroundColor, shadow:getComputedStyle(c).boxShadow, slot:c.dataset.slot,
          nAcc: li.querySelectorAll("details details,[role=tab]").length, sizes:[...new Set([...li.querySelectorAll("*")].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>getComputedStyle(e).fontSize))] };
      });
    });
    r.sizesBiblia = await p.evaluate(()=>[...new Set([...document.querySelectorAll('[data-slot=biblia-cards] *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>e.tagName+":"+getComputedStyle(e).fontSize))]);
    // abrir por teclado
    const s3 = p.locator("#regra-03 summary"); await s3.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(200);
    r.enterAbre = await p.locator("#regra-03 details").evaluate(d=>d.open);
    await p.keyboard.press(" "); await p.waitForTimeout(200);
    r.espacoFecha = !(await p.locator("#regra-03 details").evaluate(d=>d.open));
    r.nomeSummary = await s3.evaluate(e=>e.textContent);
    // toque no meio do card fechado
    const c5 = p.locator("#regra-05 [data-slot=card]"); await c5.scrollIntoViewIfNeeded(); const bb5=await c5.boundingBox();
    if (w<500) await c5.tap({position:{x:bb5.width/2,y:bb5.height/2}}); else await c5.click({position:{x:bb5.width/2,y:bb5.height/2}});
    await p.waitForTimeout(300); r.toqueAbre = await p.locator("#regra-05 details").evaluate(d=>d.open);
    await p.locator("#regra-05").screenshot({path:path.join(dir("M7-CRE-02"),`regra05-aberta-${w}.png`)});
    // texto aberto
    r.textoAberto05 = await p.locator("#regra-05 dl").innerText();
    // a11y tree do cartão regra
    r.ariaRegra = await p.locator("#regra-05").ariaSnapshot().catch(e=>String(e));
    r.ariaParte = await p.locator('[data-slot=biblia-cards] li').nth(1).ariaSnapshot().catch(e=>String(e));
    await p.screenshot({path:path.join(dir("M7-CRE-01"),`mundo-full-${w}.png`),fullPage:true});
    r.altPagina = await p.evaluate(()=>document.documentElement.scrollHeight);
    r.headerH = await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
    r.cls = await p.evaluate(()=>window.__cls);
    r.console = cons;
    // hash nas 13
    r.hash=[];
    for (let k=1;k<=13;k++){ const id="regra-"+String(k).padStart(2,"0");
      const p2 = await ctx.newPage(); await p2.goto(URL+"#"+id,{waitUntil:"domcontentloaded",timeout:120000}); await p2.waitForTimeout(1200);
      const o = await p2.evaluate(id=>{const li=document.getElementById(id);const hd=document.querySelector("header");return {top:Math.round(li.getBoundingClientRect().top),hh:hd?Math.round(hd.getBoundingClientRect().bottom):null,open:li.querySelector("details")?.open}},id);
      if (k===7) await p2.screenshot({path:path.join(dir("M7-CRE-03"),`hash-regra07-${w}.png`)});
      r.hash.push({id,...o}); await p2.close(); }
    res[w]=r; await ctx.close();
  }
  await b.close();
  fs.writeFileSync(path.join(OUT,"ui","medidas.json"),JSON.stringify(res,null,1));
  console.log("ok");
})();
