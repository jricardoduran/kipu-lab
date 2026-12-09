import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
const page=await browser.newPage({viewport:{width:1280,height:800}}),requests=[],errors=[];
page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});
await page.goto('http://127.0.0.1:8765/another-universe-bucaramanga/universo14/',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>window.__au14?.state.objects>0&&window.__au14.state.active.includes('7_4'),null,{timeout:60000});
console.log('BASE',JSON.stringify(await page.evaluate(()=>window.__au14.state)));
if(requests.some(u=>/\/capas\/|\/registros\/|\/arte-v2\/|\/fotos\//.test(u)))throw Error('Non-geometric payload loaded by default');
await mkdir('/tmp/au14-screens',{recursive:true});await page.screenshot({path:'/tmp/au14-screens/map.png'});
await page.evaluate(()=>window.__au14.inspect('7_4/65'));
await page.waitForFunction(()=>document.querySelector('#objectArt button')&&document.querySelector('#objectName').textContent==='Objeto 7_4/65');
await page.locator('#view25').click();await page.locator('#skin').click();
await page.waitForFunction(()=>window.__au14.state.skins>=4,null,{timeout:60000});
console.log('SKINS',JSON.stringify(await page.evaluate(()=>window.__au14.state)));
await page.screenshot({path:'/tmp/au14-screens/volume.png'});
await page.locator('#objectArt button').first().click();await page.waitForFunction(()=>document.querySelector('#objectArt img')?.naturalWidth>0);
await page.locator('#skin').click();await page.waitForFunction(()=>window.__au14.state.skins===0);
await page.locator('#offline').click();await page.locator('#jump').selectOption('7_4');await page.waitForFunction(()=>window.__au14.state.objects>0&&window.__au14.state.hits>0);
await page.locator('#view3').click();await page.waitForFunction(()=>window.__au14.state.view==='3');
if(errors.length)throw Error(errors.join('\n'));
console.log('PASS: selective streaming, object ID, optional SVG skins and photo, cache-only reload, 3D');
}finally{await browser.close()}
