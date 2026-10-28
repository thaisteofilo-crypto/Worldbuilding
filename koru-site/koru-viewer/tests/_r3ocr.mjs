import { createWorker, PSM } from 'tesseract.js'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const w=await createWorker('por',1,{cachePath:join(tmpdir(),'koru-tesseract')}); await w.setParameters({tessedit_pageseg_mode:PSM.SPARSE_TEXT});
const {data}=await w.recognize(process.argv[2],{rectangle:{left:0,top:654,width:648,height:498}}); console.log(JSON.stringify(data.text)); await w.terminate();
