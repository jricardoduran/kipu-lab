'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
async function generar(N,A,R){
 const r=R.conectar(N,A,N.memoria()), tests=[];
 const check=(v,m)=>{if(!v)throw Error(m);tests.push(m)};
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const dato=(tabla,entidad,dimension,valor)=>({tabla,entidad,dimension,valor});
 const rows=(tabla,entidad,x)=>Object.entries(x).map(([k,v])=>dato(tabla,entidad,k,v));
 const local=(...asignaciones)=>({op:"local",asignaciones:asignaciones.flat()});
 const abrir=(nombre,ruta=[])=>({op:"abrirGeo",nombre,ruta});
 const geo=(ruta,...asignaciones)=>({op:"geo",ruta,asignaciones:asignaciones.flat()});
 const ask=(h,tabla,geometrias=[],corte)=>h.consultaRuta({geometrias,pregunta:{op:"filas",tabla},...(corte?{corte}:{})});
 // La primera aparición constituye tabla, identidad y dimensiones. Las etiquetas locales son requeridas por este perfil.
 await r.transaccion([
 local(rows("Organizacion","finanzas",{nombre:"Obligaciones financieras",destino:1}),rows("Organizacion","costos",{nombre:"Costos",destino:2})),
 local(rows("Obligacion","visa-demo",{nombre:"Tarjeta A (ficticia)",tipo:"Tarjeta"}),rows("Obligacion","credito-demo",{nombre:"Crédito B (ficticio)",tipo:"Crédito"})),
 local(rows("Costo","vivienda-demo",{nombre:"Vivienda (ficticia)",importe:120000000,fecha:20261205}),rows("Costo","internet-demo",{nombre:"Internet (ficticio)",importe:9000000,fecha:20261212})),
 abrir("obligacion-0"),abrir("obligacion-1"),
 geo(["obligacion-0"],rows("Observacion","o0",{fecha:20261201,saldo:1000000000,cupo:200000000}),rows("Vencimiento","v0",{fecha:20261210,cuota:["importe",50000000]}),rows("Vencimiento","v1",{fecha:20270110,cuota:["porcentaje",0,500]})),
 geo(["obligacion-1"],rows("Observacion","o0",{fecha:20261201,saldo:2000000000}),rows("Vencimiento","v0",{fecha:20261215,cuota:["importe",70000000]})),
 abrir("vencimiento-0",["obligacion-0"]),
 geo(["obligacion-0","vencimiento-0"],rows("Realizacion","p0",{fecha:20261202,importe:10000000}))
 ],"fundacion-personal-1");
 const inicial=await r.head(),prefijo=await r.exportar();
 // Una observación nueva y un segundo pago: no se modifica el prefijo.
 await r.transaccion([geo(["obligacion-0"],rows("Observacion","o1",{fecha:20261203,saldo:980000000,cupo:220000000})),geo(["obligacion-0","vencimiento-0"],rows("Realizacion","p1",{fecha:20261203,importe:5000000}))],"extension-personal-1");
 const head=await r.head(), raw=await r.exportar(),st=N.memoria();await N.restaurar(st,raw,A.usar(N));const h=R.conectar(N,A,st);
 const tables=await h.api.preguntar({op:"tablas"}),org=await ask(h,"Organizacion"),ob=await ask(h,"Obligacion"),cost=await ask(h,"Costo");
 check(eq(tables.map(t=>t.tabla),["Organizacion","Obligacion","Costo"]),"Tres tablas raíz, sin directorio duplicado");
 check(org.every(o=>tables[o.destino]?.tabla),"Organización resuelve coordenadas de tabla");
 check(ob.length===2&&cost.length===2,"Dos obligaciones y dos costos ficticios");
 const obs=await ask(h,"Observacion",["obligacion-0"]),other=await ask(h,"Observacion",["obligacion-1"]);
 check(obs.length===2&&obs[1].saldo===980000000,"Dos observaciones y saldo vigente");
 check(!Object.hasOwn(other[0],"cupo"),"Cupo ausente no es cero");
 const vs=await ask(h,"Vencimiento",["obligacion-0"]),p=await ask(h,"Realizacion",["obligacion-0","vencimiento-0"]);
 check(vs.length===2&&p.reduce((s,x)=>s+x.importe,0)===15000000,"Dos vencimientos y dos pagos parciales");
 check(vs[0].cuota[1]-p.reduce((s,x)=>s+x.importe,0)===35000000,"Pendiente de ejemplo: COP 350.000");
 check(Number((BigInt(obs[vs[1].cuota[1]].saldo)*BigInt(vs[1].cuota[2])+5000n)/10000n)===50000000,"Cuota porcentual sobre observación explícita: COP 500.000");
 check((await ask(h,"Observacion",["obligacion-0"],inicial)).length===1,"Consulta histórica conserva observación anterior");
 check(same(prefijo,raw.slice(0,prefijo.length)),"Prefijo exacto intacto");
 check(same(raw,await h.exportar())&&eq(await h.head(),head),"Restauración byte a byte y corte idéntico");
 let rejected=false;try{await r.transaccion([geo(["obligacion-0"],rows("Observacion","invalida",{saldo:"no-numero"}))],"rechazo-demo")}catch{rejected=true}
 check(rejected&&same(raw,await r.exportar()),"Tipo inválido rechazado sin efecto");
 return {raw,head,inicial,tests};
}
(async()=>{const base=path.join(__dirname,'../01-sintesis-recursiva');const ctx=vm.createContext({crypto:globalThis.crypto,TextEncoder,TextDecoder,structuredClone,console});ctx.window=ctx;for(const f of ["original/k2p.js","original/k4b.js","original/k5b.js","almacen.js","nucleo.js","ambiente.js","recursivo.js"])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});const {N,A,R}=vm.runInContext('({N:Nucleo,A:Ambiente,R:Recursivo})',ctx);const o=await generar(N,A,R);const bin=Buffer.from(o.raw);const h=crypto.createHash('sha256').update(bin).digest('hex');console.log(o.tests.join('\n'),o.head,h);const target=path.join(__dirname,'trayectoria.k5b');if(process.argv.includes('--escribir'))fs.writeFileSync(target,bin);else if(!bin.equals(fs.readFileSync(target)))throw Error('Binario publicado no reproducible');})().catch(e=>{console.error(e);process.exitCode=1});
