// SPDX-License-Identifier: GPL-3.0-or-later
import {appendRevision} from "./core.js";
export function createBridge({read,write,onStats}){
 let worker=null, current=null, serial=0, queue=[],closed=false;
 const histories=new Map(),locks=new Map(), stats={done:0,failed:0,ms:0,generatedBytes:0,heap:0,recipeBytes:0,error:""};
 const measure=()=>onStats({...stats,pending:queue.length+(current?1:0)});
 function start(){if(worker)return;worker=new Worker(new URL("./worker.js",import.meta.url),{type:"module"});
  worker.onmessage=e=>finish(e.data);worker.onerror=e=>{stats.error=e.message||"Error en worker";failCurrent(stats.error)};
 }
 function failCurrent(error){if(worker)worker.terminate();worker=null;if(current)finish({id:current.id,error})}
 function finish(data){if(!current||data.id!==current.id)return;
  const job=current;current=null;clearTimeout(job.timer);
  if(data.error){stats.error=data.error;stats.failed+=job.recipes.length}
  else{stats.error="";stats.ms=data.elapsed;stats.heap=data.heap;for(const r of data.results){if(r.error)stats.failed++;else{stats.done++;stats.generatedBytes+=r.bytes}}}
  if(job.valid())job.resolve(data);else job.resolve(null);
  measure();pump();
 }
 function pump(){if(current||closed)return;
  while(queue.length){const job=queue.shift();if(!job.valid()){job.resolve(null);continue}
   current=job;try{start();job.timer=setTimeout(()=>failCurrent("Tiempo máximo de sector excedido"),45000);worker.postMessage({id:job.id,recipes:job.recipes})}catch(e){failCurrent(String(e.message||e))}break;
  }measure();
 }
 async function record(k,recipes){
  const key="au152/recipes/"+k;
  const prev=locks.get(key)||Promise.resolve();
  const next=prev.catch(()=>{}).then(async()=>{let history=histories.get(k);if(!history)history=await read(key)||[];
   const records=recipes.map(({i,id,code,parts,evidence})=>({i,id,code,parts,evidence}));
   stats.recipeBytes=new TextEncoder().encode(JSON.stringify(records)).byteLength;
   let updated=appendRevision(history,records,new Date().toISOString());if(updated!==history)await write(key,updated);
   histories.delete(k);histories.set(k,updated);if(histories.size>24)histories.delete(histories.keys().next().value);return updated;
  });locks.set(key,next);try{return await next}finally{if(locks.get(key)===next)locks.delete(key)}
 }
 function submit(k,recipes,valid){return new Promise(resolve=>{
  const job={id:++serial,recipes,valid,resolve};queue.push(job);pump();
 })}
 return {record,submit,history:async k=>histories.get(k)||await read("au152/recipes/"+k)||[],stats,close(){closed=true;if(worker)worker.terminate();worker=null;if(current){clearTimeout(current.timer);current.resolve(null);current=null}for(const j of queue)j.resolve(null);queue=[];measure()}};
}
