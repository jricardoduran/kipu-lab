import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});
 await page.goto('http://127.0.0.1:8765/another-universe-bucaramanga/sculta-v15-2/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__au07?.state?.ready,null,{timeout:60000});
 await page.waitForFunction(()=>window.__au07.state.stats.scultaBuildings>0&&window.__au07.state.stats.scultaParts>0,null,{timeout:90000});
 let before=await page.evaluate(()=>window.__au07.state);assert.equal(before.stats.legacyBuildings,0);console.log('GEMINI ONLY',JSON.stringify(before));
 await page.screenshot({path:'/tmp/au15.png'});
 await page.evaluate(()=>{let e=document.querySelector('#proofMode');e.value='empty';e.dispatchEvent(new Event('change'))});
 await page.waitForFunction(()=>window.__au07.state.stats.scultaBuildings===0&&window.__au07.state.stats.legacyBuildings===0);
 await page.evaluate(()=>{let e=document.querySelector('#proofMode');e.value='sculta';e.dispatchEvent(new Event('change'))});
 await page.waitForFunction(()=>window.__au07.state.stats.scultaBuildings>0,null,{timeout:90000});
 const all=await page.evaluate(()=>window.__au07.state);assert.equal(all.stats.legacyBuildings,0);
 assert.deepEqual(errors,[]);console.log('PASS: terreno vacío, Gemini + Sculta y Sculta puro',JSON.stringify(all));
}finally{await browser.close()}
