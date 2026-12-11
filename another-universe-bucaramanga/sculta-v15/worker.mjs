// SPDX-License-Identifier: GPL-3.0-or-later
import {loadForma} from "./edge.mjs";
import {generate} from "./core.mjs";
let engine;
let queue=Promise.resolve();
self.onmessage=e=>{queue=queue.then(async()=>{
 const {id,recipes}=e.data;
 try{
  if(!engine||engine._trapped)engine=await loadForma(new URL("./forma.wasm",import.meta.url),{fresh:true});
  let results=[], transfers=[], t=performance.now();
  for(const r of recipes){try{
   if(engine._trapped)engine=await loadForma(new URL("./forma.wasm",import.meta.url),{fresh:true});
   const a=generate(engine,r.code);results.push({i:r.i,...a});transfers.push(a.triangles.buffer);
  }catch(error){results.push({i:r.i,error:String(error.message||error)})}}
  self.postMessage({id,results,elapsed:performance.now()-t,heap:engine.memory.buffer.byteLength},transfers);
 }catch(error){self.postMessage({id,error:String(error.message||error)})}
})};
