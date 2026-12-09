import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error')console.log('BROWSER',m.text())});
 await page.goto('http://127.0.0.1:8765/another-universe-bucaramanga/open-world-pro.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__au07?.state.ready,{timeout:60000});
 await page.waitForFunction(()=>window.__au07.state.stats.tiles>=6&&window.__au07.state.places>0,{timeout:60000});
 let start=await page.evaluate(()=>window.__au07.state);console.log('READY',JSON.stringify(start));
 if(start.stats.triangles<1000)throw Error('3D geometry not rendered');
 await mkdir('/tmp/au07-screens',{recursive:true});await page.screenshot({path:'/tmp/au07-screens/third-person.png'});
 await page.keyboard.press('e');await page.waitForFunction(()=>window.__au07.state.mode==='car');
 await page.keyboard.down('w');await page.waitForTimeout(1600);await page.keyboard.up('w');
 const drive=await page.evaluate(()=>window.__au07.state);console.log('DRIVE',JSON.stringify(drive));
 if(Math.hypot(drive.x-start.x,drive.y-start.y)<1)throw Error('Car did not move');
 await page.keyboard.press('e');await page.waitForFunction(()=>window.__au07.state.mode==='walk');
 await page.keyboard.press('c');await page.waitForTimeout(1000);await page.screenshot({path:'/tmp/au07-screens/aerial.png'});
 await page.keyboard.press('f');console.log('MISSION',JSON.stringify(await page.evaluate(()=>window.__au07.state)));
 if(errs.length)throw Error(errs.join('\n'));console.log('PASS: real WebGL, streamed roads and places, enter, drive, exit, camera');
}finally{await browser.close()}
