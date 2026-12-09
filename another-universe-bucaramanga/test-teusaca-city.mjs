import {chromium} from 'playwright';
import {mkdir,readFile} from 'node:fs/promises';
const dir=new URL('./generacion-v1/teusaca-v1/',import.meta.url);
const state=JSON.parse(await readFile(new URL('estado.json',dir),'utf8'));
if(!state.renderUnits)throw Error('No geographically associated facade units available');
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});
 await page.goto('http://127.0.0.1:8765/another-universe-bucaramanga/teusaca-city.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__au07?.state?.ready,null,{timeout:60000});
 await page.waitForFunction(()=>window.__au07.state.stats.composedMeshes>0&&!window.__au07.state.geminiVisiting,null,{timeout:60000});
 const before=await page.evaluate(()=>window.__au07.state);console.log('NORMAL PLAY',JSON.stringify(before));
 await mkdir('/tmp/au12-screens',{recursive:true});await page.screenshot({path:'/tmp/au12-screens/normal-play.png'});
 await page.locator('#geminiBtn').click();
 await page.waitForFunction(()=>document.querySelector('#geminiPhoto')?.naturalWidth>0&&document.querySelector('#sceneElevation canvas'),null,{timeout:20000});
 await page.locator('#geminiCompare').click();await page.waitForFunction(()=>window.__au07.state.stats.composedMeshes===0);
 await page.locator('#geminiCompare').click();await page.waitForFunction(()=>window.__au07.state.stats.composedMeshes>0);
 await page.locator('#geminiVisit').click();await page.waitForFunction(()=>window.__au07.state.ready&&window.__au07.state.geminiVisiting&&window.__au07.state.stats.composedMeshes>0,null,{timeout:60000});
 await page.screenshot({path:'/tmp/au12-screens/reference.png'});
 await page.locator('#geminiClose').click();await page.waitForFunction(()=>!window.__au07.state.geminiVisiting&&window.__au07.state.stats.composedMeshes>0);
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: composed meshes visible in normal play, photos, toggle, reference camera, persistence after closing');
}finally{await browser.close()}
