#!/usr/bin/env node
// Medic publication: use the EXISTING Qipu/Recursivo engine to constitute and extend
// native K5B trajectories. This script provides only publication orchestration.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {webcrypto,createHash}=require('node:crypto');
const {TextEncoder,TextDecoder}=require('node:util');
const assert=require('node:assert/strict');
const rootDir=path.resolve(__dirname,'../..');
const coop=path.join(rootDir,'cooperation');
const alias='medic';
const dir=path.join(coop,alias);
const sha=b=>createHash('sha256').update(b).digest('hex');
const runtime=fs.readFileSync(path.join(rootDir,'education-topology/runtime.js'),'utf8');
const ctx={TextEncoder,TextDecoder,crypto:webcrypto,structuredClone,console,Buffer,Uint8Array,URL,URLSearchParams,setTimeout,clearTimeout};
ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
vm.runInContext(runtime,ctx,{filename:'education-topology/runtime.js',timeout:20000});
const {Nucleo,Recursivo,TopologiaPosicional}=vm.runInContext('({Nucleo,Recursivo,TopologiaPosicional})',ctx);
const b=path.join(dir,'proposal-source.html'),html=fs.readFileSync(b),materialHash=sha(html);
const immutable=path.join(dir,'materiales',materialHash),topoFile=path.join(dir,'topologia.k5b');
const regFile=path.join(coop,'registro.k5b');
const asBuffer=x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength);
const samePrefix=(before,after)=>assert.ok(after.subarray(0,before.length).equals(before),'Trajectory prefix changed');
function writeIfDifferent(file,data){
 fs.mkdirSync(path.dirname(file),{recursive:true});
 if(fs.existsSync(file)){const old=fs.readFileSync(file);if(old.equals(data))return false;}
 fs.writeFileSync(file,data);return true;
}
async function fromOld(filename){
 const mem=Nucleo.memoria();
 let old=Buffer.alloc(0);
 if(fs.existsSync(filename)){
  old=fs.readFileSync(filename);
  if(old.length)await Nucleo.restaurar(mem,new Uint8Array(old));
 }
 return {root:Recursivo.conectar(Nucleo,null,mem),old};
}
async function verifyTopology(buf){
 const mem=Nucleo.memoria();
 await Nucleo.restaurar(mem,new Uint8Array(buf));
 const root=Recursivo.conectar(Nucleo,null,mem);
 const cols=await root.api.preguntar({op:'filas',tabla:'Raiz'});
 assert.equal(cols[0].entidad,'entrada');
 const content=await root.api.preguntar({op:'filas',tabla:'Realizacion'});
 assert.equal(content[0].entidad,alias);
 const resolved=await (await TopologiaPosicional.abrir(root)).resolver({q:[[],0,0,0]});
 assert.equal(resolved.resultados.length,1);
 assert.equal(resolved.resultados[0].objeto.emit,materialHash);
 return await root.head();
}
async function main(){
 const {root:topology,old:oldTopo}=await fromOld(topoFile);
 const realization={tabla:'Realizacion',entidad:alias,dimension:'r',valor:JSON.stringify({emit:materialHash})};
 if(!oldTopo.length)await topology.api.asignar([
   {tabla:'Raiz',entidad:'entrada',dimension:'r',valor:JSON.stringify({q:[[],1,0,0]})},
   realization
 ],'medic-initial-'+materialHash.slice(0,16));
 else await topology.api.asignar([realization],'medic-html-'+materialHash.slice(0,16));
 const topoBytes=asBuffer(await topology.exportar());
 samePrefix(oldTopo,topoBytes);
 const topoHead=await verifyTopology(topoBytes);
 const {root:registry,old:oldRegistry}=await fromOld(regFile);
 const rows=await registry.api.preguntar({op:'filas',tabla:'Propuesta'});
 const found=rows.find(x=>x.entidad===alias);
 if(found){
  const existing=JSON.parse(found.r);
  assert.equal(existing.ruta,'medic/topologia.k5b');
  assert.equal(existing.ancla,sha(topoBytes.subarray(0,existing.longitud)),'Registered topology prefix mismatch');
 }else{
  const entry={ruta:'medic/topologia.k5b',ancla:sha(topoBytes),longitud:topoBytes.length};
  await registry.api.asignar([{tabla:'Propuesta',entidad:alias,dimension:'r',valor:JSON.stringify(entry)}],'register-medic-'+materialHash.slice(0,16));
 }
 const registryBytes=asBuffer(await registry.exportar());
 samePrefix(oldRegistry,registryBytes);
 const verifyReg=Nucleo.memoria();
 await Nucleo.restaurar(verifyReg,new Uint8Array(registryBytes));
 const rr=Recursivo.conectar(Nucleo,null,verifyReg);
 const published=await rr.api.preguntar({op:'fila',tabla:'Propuesta',entidad:alias});
 assert.equal(JSON.parse(published.r).ruta,'medic/topologia.k5b');
 const regHead=await rr.head();
 const was=writeIfDifferent(immutable,html);
 writeIfDifferent(topoFile,topoBytes);
 writeIfDifferent(topoFile+'.corte.json',Buffer.from(JSON.stringify(topoHead)));
 writeIfDifferent(regFile,registryBytes);
 writeIfDifferent(regFile+'.corte.json',Buffer.from(JSON.stringify(regHead)));
 const report={alias,materialSha256:materialHash,materialBytes:html.length,newMaterial:was,topology:{...topoHead,sha256:sha(topoBytes)},registry:{...regHead,sha256:sha(registryBytes)},prefixPreserved:true,questionResolved:true};
 writeIfDifferent(path.join(dir,'verification.json'),Buffer.from(JSON.stringify(report,null,2)+'\n'));
 console.log(JSON.stringify(report,null,2));
}
main().catch(e=>{console.error(e.stack||String(e));process.exitCode=1});
