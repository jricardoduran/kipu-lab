import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1366,height:850},deviceScaleFactor:1});const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});
 await page.goto('http://127.0.0.1:8765/another-universe-bucaramanga/calle-observada.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__au07?.state?.ready,null,{timeout:60000});
 try{await page.waitForFunction(()=>window.__au07.state.observedId==='147389854351041:2'&&window.__au07.state.layer==='audit'&&document.querySelector('#observedState')?.textContent.startsWith('Superficie presente')&&document.querySelector('#observedPhoto')?.naturalWidth>0&&!!document.querySelector('#observedArt canvas'),null,{timeout:60000})}catch(e){console.log('STATE',JSON.stringify(await page.evaluate(()=>window.__au07.state)));throw e}
 console.log('CALLE48',JSON.stringify(await page.evaluate(()=>window.__au07.state)));
 await mkdir('/tmp/au13-street',{recursive:true});await page.screenshot({path:'/tmp/au13-street/calle48.png'});
 const pixel=await page.locator('#observedArt canvas').evaluate(c=>[...c.getContext('2d').getImageData(5,5,1,1).data]);
 if(pixel[3]!==255)throw Error('Transparent graphic '+pixel);
 await page.locator('#layerBtn').click();await page.waitForFunction(()=>window.__au07.state.layer==='only'&&window.__au07.state.stats.composedMeshes>0);await page.screenshot({path:'/tmp/au13-street/solo-superficies.png'});
 await page.locator('#observedPick').selectOption('109630608306179:2');await page.waitForFunction(()=>window.__au07.state.ready&&window.__au07.state.observedId==='109630608306179:2'&&document.querySelector('#observedState')?.textContent.startsWith('Superficie presente'),null,{timeout:60000});
 await page.locator('#walkBtn').click();await page.waitForFunction(()=>!window.__au07.state.geminiVisiting&&window.__au07.state.layer==='audit');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: direct street visit, matching SVG mesh, photo, only surfaces, second view, free navigation');
}finally{await browser.close()}
