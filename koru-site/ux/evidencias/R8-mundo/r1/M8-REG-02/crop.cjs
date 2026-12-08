const path=require('path'),fs=require('fs');const { chromium } = require(path.resolve(__dirname,'../../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:200}});
const A='data:image/png;base64,'+fs.readFileSync(path.resolve(__dirname,'../../base/home-390.png')).toString('base64');const B='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'home-390.png')).toString('base64');
await p.setContent(`<body style="margin:0;display:flex;gap:10px;background:#888"><div style="width:390px;height:200px;overflow:hidden"><img src="${A}" style="margin-top:-2120px"></div><div style="width:390px;height:200px;overflow:hidden"><img src="${B}" style="margin-top:-2120px"></div></body>`);
await p.waitForTimeout(500);await p.screenshot({path:path.join(__dirname,'diff-390-base-x-atual-y2120.png')});await b.close();})();
