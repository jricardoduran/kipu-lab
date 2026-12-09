import {chromium} from 'playwright';
import {readFile,mkdir} from 'node:fs/promises';
const state=JSON.parse(await readFile(new URL('./estado.json',import.meta.url),'utf8'));
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1366,height:850}}),errors=[],req=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});page.on('request',r=>req.push(r.url()));
 const base='http://127.0.0.1:8765/another-universe-bucaramanga/universo13-bga/';
 await page.goto(base+'biblioteca.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(n=>document.querySelectorAll('#components article').length===n,state.components,{timeout:30000});
 await page.waitForFunction(n=>document.querySelectorAll('#facades article').length===n,state.facades,{timeout:30000});
 await mkdir('/tmp/bga13',{recursive:true});await page.screenshot({path:'/tmp/bga13/library.png',fullPage:true});
 if(state.facades===0)throw Error('No matched composition available to test in the world');
 const q=state.surfaces[0];req.length=0;
 await page.goto(base+'?obj='+encodeURIComponent(q.sector+'/'+q.object)+'&cara='+q.edge,{waitUntil:'domcontentloaded'});
 try{await page.waitForFunction(id=>window.__au14?.state.selected===id&&window.__au14.state.view==='3'&&window.__au14.state.skins>0,q.sector+'/'+q.object,{timeout:60000})}catch(e){console.log('STATE',JSON.stringify(await page.evaluate(()=>window.__au14?.state)));throw e}
 console.log('WORLD',JSON.stringify(await page.evaluate(()=>window.__au14.state)));
 if(!req.some(x=>x.includes('/universo13-bga/atlas/')&&x.endsWith('.svg')))throw Error('No actual atlas acquired');
 if(req.some(x=>x.includes('/arte-v2/')||x.includes('/generacion-v1/teusaca-v1/proyecciones/')))throw Error('Legacy graphics/observations loaded');
 await page.screenshot({path:'/tmp/bga13/facade.png'});
 await page.locator('#skin').click();await page.waitForFunction(()=>window.__au14.state.skins===0);
 await page.locator('#skin').click();await page.waitForFunction(()=>window.__au14.state.skins>0);
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: library gallery, real SVG in WebGL, direct object face, no legacy art, toggle');
}finally{await browser.close()}
