'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const G=require('./agrupacion.js'),ctx=vm.createContext({crypto:crypto.webcrypto,TextEncoder,TextDecoder,structuredClone,console});ctx.window=ctx;
for(const f of ['original/k2p.js','original/k4b.js','original/k5b.js','almacen.js','nucleo.js','ambiente.js','recursivo.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
const {N,A,R}=vm.runInContext('({N:Nucleo,A:Ambiente,R:Recursivo})',ctx);
(async()=>{
 const raw=fs.readFileSync(path.join(__dirname,'trayectoria.k5b')),st=N.memoria();await N.restaurar(st,new Uint8Array(raw),A.usar(N));const r=R.conectar(N,A,st),head=await r.head(),all=await r.api.preguntar({op:'filas',tabla:'Producto'}),p=all.filter(x=>x.tipoOrigen!=='variable_parent');
 assert.equal(all.length,504);assert.equal(p.length,490);assert.equal(new Set(all.map(x=>x.posicion)).size,504);
 for(const x of all){const row=await r.api.preguntar({op:'fila',tabla:'Producto',entidad:x.posicion});assert.equal(row.entidad,x.entidad);assert.equal(row.posicion,x.posicion);}
 assert.equal(G.similitud('Árbol 2','arbol-2'),1);assert.equal(G.similitud('abcde','abcdf'),0.8);assert.equal(G.similitud('','abc'),0);
 const chain=[{posicion:0,nombre:'aaaaa'},{posicion:1,nombre:'aaaab'},{posicion:2,nombre:'aaabb'}];assert.equal(G.preparar(chain).agrupar(80).length,2);
 const check=(rows,threshold)=>{const gs=G.preparar(rows).agrupar(threshold),members=gs.flatMap(g=>g.miembros);assert.equal(members.length,rows.length);assert.equal(new Set(members.map(x=>x.posicion)).size,rows.length);assert.deepEqual(members.map(x=>x.posicion).sort((a,b)=>a-b),rows.map(x=>x.posicion).sort((a,b)=>a-b));for(const g of gs){assert.equal(g.representante.posicion,Math.min(...g.miembros.map(x=>x.posicion)));for(const a of g.miembros)for(const b of g.miembros)assert(G.similitud(a.nombre,b.nombre)+1e-12>=threshold/100);}return gs;};
 const groups=check(p,80),withParents=check(all,80),exact=check(p,100),reverse=check(p.slice().reverse(),80);assert.deepEqual(groups.map(g=>g.miembros.map(x=>x.posicion)),reverse.map(g=>g.miembros.map(x=>x.posicion)));
 const rom=groups.find(g=>g.miembros.some(x=>x.entidad==='W-47380'));assert(rom);assert(rom.miembros.length>1);
 assert(Buffer.from(await r.exportar()).equals(raw));assert.deepEqual(await r.head(),head);
 for(const h of ['catalogo-continuo.html','catalogo-agrupado.html']){const html=fs.readFileSync(path.join(__dirname,h),'utf8');assert(!html.includes('id="next"'));assert(!html.includes('id="prev"'));assert(html.includes('vistas-catalogo.js'));assert(!html.includes('github-lotes.js'));}
 const summarize=gs=>({tarjetas:gs.length,gruposMultiples:gs.filter(g=>g.miembros.length>1).length,productosAgrupados:gs.filter(g=>g.miembros.length>1).reduce((s,g)=>s+g.miembros.length,0),maxGrupo:Math.max(...gs.map(g=>g.miembros.length))});
 console.log(JSON.stringify({head,sha256:crypto.createHash('sha256').update(raw).digest('hex'),productos:all.length,visibles:p.length,umbral80:summarize(groups),conPadres:summarize(withParents),umbral100:summarize(exact),ejemplo:rom.miembros.map(x=>({posicion:x.posicion,id:x.entidad,nombre:x.nombre})),pruebas:'posiciones consultadas individualmente, partición completa, todos los pares, determinismo, sin escritura, cadena no transitiva, HTML sin paginación'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
