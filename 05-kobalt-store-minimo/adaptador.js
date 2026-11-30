'use strict';
// Perfil snapshot v2: no constituye valores ficticios. API real, sin alterar núcleo.
const ComercioMinimo=(()=>{
 const enc=new TextEncoder(),need=(b,m)=>{if(!b)throw Error(m);},own=(o,k)=>Object.hasOwn(o,k);
 const text=(v,k)=>{need(v===undefined||v===null||typeof v==='string','Texto inválido: '+k);return typeof v==='string'&&v.length?v:undefined;};
 function partes(s){const a=[];let p='',n=0;for(const c of s){const k=enc.encode(c).length;if(n+k>4096){a.push(p);p='';n=0;}p+=c;n+=k;}if(p)a.push(p);return a;}
 // Árbol etiquetado para distinguir objeto y lista, sin convertir tipos ni crear defaults.
 function arbol(x){if(x===null||typeof x==='string'||typeof x==='boolean'||Number.isSafeInteger(x))return x;if(Array.isArray(x))return ['lista',...x.map(arbol)];need(x&&typeof x==='object','Atributo no representable');return ['objeto',...Object.entries(x).map(([k,v])=>[k,arbol(v)])];}
 function desarbol(x){if(!Array.isArray(x))return x;if(x[0]==='lista')return x.slice(1).map(desarbol);need(x[0]==='objeto','Árbol de atributos inválido');return Object.fromEntries(x.slice(1).map(([k,v])=>[k,desarbol(v)]));}
 function proyectar(p){need(Number.isSafeInteger(p.woo_id)&&p.woo_id>0,'ID Woo inválido');const nombre=text(p.name,'name');need(nombre,'Nombre ausente');need(['simple','variation','variable_parent'].includes(p.product_type),'Tipo origen inválido');const out={nombre,tipoOrigen:p.product_type};for(const [k,s] of [['descripcion','description'],['descripcionCorta','short_desc']]){const v=text(p[s],s);if(v!==undefined)out[k]=partes(v);}
 const sku=text(p.sku,'sku');if(sku!==undefined)out.sku=sku;
 if(p.parent_id!==undefined&&p.parent_id!==null){need(Number.isSafeInteger(p.parent_id)&&p.parent_id>=0,'Padre inválido');if(p.parent_id>0)out.padreOrigen=p.parent_id;}
 if(p.attributes!==undefined&&p.attributes!==null){need(typeof p.attributes==='object','Atributos inválidos');if(Array.isArray(p.attributes)?p.attributes.length:Object.keys(p.attributes).length)out.atributos=arbol(p.attributes);}
 const stock=p.stock?.stock_quantity;if(stock!==undefined&&stock!==null){need(Number.isSafeInteger(stock)&&stock>=0,'Stock histórico inválido');out.stockHistorico=stock;}
 // No hay precio ni categoría en el snapshot verificado. Si una nueva fuente tiene
 // campos monetarios, exigir mapeo explícito de moneda, semántica y procedencia.
 for(const k of ['price','regular_price','sale_price','precio','category','categories','categoria'])need(!own(p,k),'Fuente nueva: revisar mapeo de '+k);
 return out;}
 const asignar=(tabla,entidad,datos)=>Object.entries(datos).map(([dimension,valor])=>({tabla,entidad,dimension,valor}));
 const ruta=h=>'../04-kobalt-store/imagenes/kobalt_'+h+'.webp';
 async function importar(r,p,ims){const id='W-'+p.woo_id,datos=proyectar(p);for(const im of ims)need(/^[a-f0-9]{64}$/.test(im.hash)&&im.name==='kobalt_'+im.hash+'.webp'&&Number.isSafeInteger(im.bytes)&&im.bytes>0,'Imagen inválida');
 const old=await r.api.preguntar({op:'fila',tabla:'Producto',entidad:id});
 if(old){for(const k of ['nombre','tipoOrigen','descripcion','descripcionCorta','sku','padreOrigen','atributos','stockHistorico'])need(JSON.stringify(old[k])===JSON.stringify(datos[k]),'Reimportación divergente '+id+' '+k);const links=(await r.api.preguntar({op:'filas',tabla:'ProductoImagen'})).filter(x=>x.producto===id).sort((a,b)=>a.posicion-b.posicion);need(links.length===ims.length&&links.every((x,i)=>x.imagen===ims[i].hash),'Referencias divergentes '+id);return {omitido:true};}
 const a=asignar('Producto',id,datos),seen=new Set();for(const [i,im] of ims.entries()){if(!seen.has(im.hash)){seen.add(im.hash);const prev=await r.api.preguntar({op:'fila',tabla:'Imagen',entidad:im.hash});if(prev)need(prev.bytes===im.bytes,'Longitud imagen divergente');else a.push(...asignar('Imagen',im.hash,{bytes:im.bytes}));}
 // El nombre técnico es exigido por la API; no se añade otra dimensión de orden.
 a.push(...asignar('ProductoImagen',id+'-'+i,{producto:id,imagen:im.hash}));}
 await r.api.asignar(a,'importar-'+id);return {omitido:false};}
 return {importar,proyectar,partes,desarbol,ruta};
})();