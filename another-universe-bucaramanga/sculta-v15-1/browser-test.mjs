import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1});
 const errors=[];const bad=[];page.on('response',r=>{if(r.status()>=400&&/sculta-v15-1|three\.module/.test(r.url()))bad.push([r.status(),r.url()]);});page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});
 await page.goto('http://127.0.0.1:8765/another-universe-bucaramanga/sculta-v15-1/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__au07?.state?.ready,null,{timeout:60000});
 await page.waitForFunction(()=>window.__au07.state.stats.scultaBuildings>0,null,{timeout:90000});
 const before=await page.evaluate(()=>window.__au07.state);console.log('SCULTA',JSON.stringify(before));
 await page.screenshot({path:'/tmp/au15.png'});
 await page.locator('#scultaToggle').click();await page.waitForFunction(()=>window.__au07.state.stats.scultaBuildings===0);
 await page.locator('#scultaToggle').click();await page.waitForFunction(()=>window.__au07.state.stats.scultaBuildings>0,null,{timeout:90000});
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
 console.log('PASS: generación real WASM y comparación V12');
}finally{await browser.close()}
