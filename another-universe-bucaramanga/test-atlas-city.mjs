import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1});
 const errors=[],urls=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});page.on('request',r=>urls.push(r.url()));
 await page.goto('http://127.0.0.1:8765/another-universe-bucaramanga/atlas-city.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__au07?.state?.ready,null,{timeout:60000});
 try{await page.waitForFunction(()=>window.__au07.state.stats.composedMeshes>0&&!window.__au07.state.geminiVisiting,null,{timeout:60000})}catch(e){console.log('STATE',JSON.stringify(await page.evaluate(()=>window.__au07.state)));throw e}
 console.log('NORMAL',JSON.stringify(await page.evaluate(()=>window.__au07.state)));
 if(!urls.some(u=>u.includes('/arte-v2/atlas/')&&u.endsWith('.svg')))throw Error('No SVG loaded');
 if(urls.filter(u=>u.includes('/arte-v2/componentes-v1.svg')).length!==1)throw Error('Library not acquired exactly once');
 if(urls.some(u=>u.includes('/teusaca-v1/proyecciones/')||u.includes('/teusaca-v1/fotos/')))throw Error('Normal navigation loaded full descriptions or photos');
 // Check actual rasterization of the shared symbols independently of WebGL.
 const test=await page.evaluate(async()=>{const raw=await(await fetch('./arte-v2/componentes-v1.svg')).text();const defs=new DOMParser().parseFromString(raw,'image/svg+xml').querySelector('defs');const s='<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">'+new XMLSerializer().serializeToString(defs)+'<use href="#wall" width="100" height="100" color="#b34c26"/></svg>';const u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});URL.revokeObjectURL(u);const c=document.createElement('canvas');c.width=c.height=100;const g=c.getContext('2d');g.drawImage(im,0,0);return [...g.getImageData(50,50,1,1).data]});
 if(test.join(',')!=='179,76,38,255')throw Error('SVG symbol color not rasterized '+test);
 await mkdir('/tmp/au13-screens',{recursive:true});await page.screenshot({path:'/tmp/au13-screens/art.png'});
 await page.locator('#layerBtn').click();await page.waitForFunction(()=>window.__au07.state.layer==='audit'&&window.__au07.state.stats.composedMeshes>0);await page.screenshot({path:'/tmp/au13-screens/audit.png'});
 await page.locator('#layerBtn').click();await page.waitForFunction(()=>window.__au07.state.layer==='base'&&window.__au07.state.stats.composedMeshes===0);
 await page.locator('#layerBtn').click();await page.waitForFunction(()=>window.__au07.state.layer==='art'&&window.__au07.state.stats.composedMeshes>0);
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: actual SVG symbol color, shared library fetched once, no full observations or photos, art/audit/base');
}finally{await browser.close()}
