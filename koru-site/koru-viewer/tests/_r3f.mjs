import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844}});
const p=await ctx.newPage();
await p.goto('http://localhost:3200/livro/01',{waitUntil:'networkidle'});
for (const nm of ['Menu','Sumário']){
await p.getByRole('button',{name:nm}).click();await p.waitForTimeout(1000);
console.log(nm,'inert count',await p.evaluate(()=>document.querySelectorAll('[inert]').length));
await p.keyboard.press('Escape');await p.waitForTimeout(500);}
await p.locator('button.cursor-help').first().click();await p.waitForTimeout(1000);
console.log('glos inert',await p.evaluate(()=>document.querySelectorAll('[inert]').length));
await b.close();
