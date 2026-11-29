'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx=vm.createContext({crypto:globalThis.crypto,TextEncoder,TextDecoder,structuredClone,console});ctx.window=ctx;
for(const f of ["original/k2p.js","original/k4b.js","original/k5b.js","almacen.js","nucleo.js","ambiente.js","recursivo.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
const {N,A,R}=vm.runInContext('({N:Nucleo,A:Ambiente,R:Recursivo})',ctx);
const read=n=>JSON.parse(fs.readFileSync(path.join(__dirname,n),'utf8'));
const generate=async (N,A,R,decl,seed,sales)=>{const root=R.conectar(N,A,N.memoria());await root.api.importar(decl,"constituir-aurora");for(const {icono,...args} of seed){await root.api.invocar({contrato:"registrar",args},"producto-"+args.sku);await root.api.asignar([{tabla:"Producto",entidad:args.sku,dimension:"icono",valor:icono}],"icono-"+args.sku);}for(let i=0;i<sales.length;i++)await root.api.invocar({contrato:"vender",args:sales[i]},"venta-"+i);return root;};
(async()=>{const r=await generate(N,A,R,read('contrato.json'),read('semilla.json').productos,read('semilla.json').ventas);const raw=await r.exportar();fs.writeFileSync(path.join(__dirname,'trayectoria.k5b'),Buffer.from(raw));console.log(await r.head());})().catch(e=>{console.error(e);process.exitCode=1});
