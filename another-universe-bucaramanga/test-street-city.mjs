import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
 await page.goto('http://127.0.0.1:8765/another-universe-bucaramanga/street-city.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__au07?.state?.ready,null,{timeout:60000});
 await page.waitForFunction(()=>window.__au07.state.geminiResults===3,null,{timeout:60000});
 await page.locator('#geminiBtn').click();
 await page.waitForFunction(()=>document.querySelector('#sceneElevation canvas')!==null,null,{timeout:20000});
 console.log('OPEN',JSON.stringify(await page.evaluate(()=>window.__au07.state)));
 await page.waitForFunction(()=>window.__au07.state.ready&&window.__au07.state.geminiVisiting&&window.__au07.state.streetUnits===3&&window.__au07.state.stats.tiles>0,null,{timeout:60000});
 await page.waitForFunction(()=>document.querySelector('#geminiPhoto')?.naturalWidth>0&&!!document.querySelector('#sceneElevation canvas'),null,{timeout:10000});
 console.log('SCENE',JSON.stringify(await page.evaluate(()=>window.__au07.state)));
 await mkdir('/tmp/au11-screens',{recursive:true});await page.screenshot({path:'/tmp/au11-screens/scene-02.png'});
 await page.locator('#geminiCompare').click();await page.waitForFunction(()=>window.__au07.state.streetUnits===0);await page.screenshot({path:'/tmp/au11-screens/base-02.png'});
 await page.locator('#geminiCompare').click();await page.waitForFunction(()=>window.__au07.state.streetUnits===3);
 await page.locator('#geminiPick').selectOption('254486690143006');await page.waitForFunction(()=>window.__au07.state.ready&&window.__au07.state.geminiVisiting&&window.__au07.state.streetUnits===2,null,{timeout:60000});
 await page.waitForFunction(()=>document.querySelector('#geminiPhoto')?.naturalWidth>0);await page.screenshot({path:'/tmp/au11-screens/scene-04.png'});
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: streamed sector, scene projection, real reference image, multiple storefront textures, comparison, scene switch');
}finally{await browser.close()}
