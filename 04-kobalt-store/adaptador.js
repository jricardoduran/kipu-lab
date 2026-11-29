'use strict';
const ComercioImportador=(()=>{
const asignaciones=(tabla,entidad,datos)=>Object.entries(datos).filter(([k,v])=>v!==''&&v!=null).map(([dimension,valor])=>({tabla,entidad,dimension,valor}));
const encoder=new TextEncoder();
const extensionTextos={"dimensiones":{"TextoProducto":{"producto":{"clase":"referencia","destino":"Producto"},"campo":"texto","orden":"natural","texto":"texto"}}};
function partes(s){let a=[],p='',n=0;for(const c of s){const k=encoder.encode(c).length;if(n+k>4096){a.push(p);p='';n=0;}p+=c;n+=k;}if(p)a.push(p);return a;}
async function asegurarTextos(root){const e=await root.api.preguntar({op:'esquema'});if(!e.TextoProducto)await root.api.importar(extensionTextos,'extension-textos-producto-v1');}
const ruta=h=>'imagenes/kobalt_'+h+'.webp';
async function importar(root,producto,imagenes){
 const id='W-'+producto.woo_id;
 const anterior=await root.api.preguntar({op:'fila',tabla:'Producto',entidad:id});
 if(anterior)return {id,omitido:true};
 if(!Number.isSafeInteger(producto.woo_id)||!producto.name||!Number.isSafeInteger(producto.stock.stock_quantity)||producto.stock.stock_quantity<0)throw Error('Producto inválido');
 const p={wooId:producto.woo_id,nombre:producto.name,descripcion:producto.description??'',descripcionCorta:producto.short_desc??'',sku:producto.sku??'',tipoOrigen:producto.product_type,padreOrigen:producto.parent_id??0,atributos:JSON.stringify(producto.attributes??{}),stockHistorico:producto.stock.stock_quantity,stockOrigen:JSON.stringify(producto.stock),precio:0,precioAsignado:false};
 const largos=[];
 for(const campo of ['descripcion','descripcionCorta'])if(encoder.encode(p[campo]).length>4096){largos.push([campo,partes(p[campo])]);delete p[campo];}
 if(largos.length)await asegurarTextos(root);
 const assignments=asignaciones('Producto',id,p),seen=new Set();
 for(const [campo,ps] of largos)for(const [orden,texto] of ps.entries())assignments.push(...asignaciones('TextoProducto',id+'-'+campo+'-'+orden,{producto:id,campo,orden,texto}));
 for(const [orden,im] of imagenes.entries()){
  if(!/^[a-f0-9]{64}$/.test(im.hash)||im.name!=='kobalt_'+im.hash+'.webp'||!Number.isSafeInteger(im.bytes)||im.bytes<=0)throw Error('Referencia de imagen inválida');
  if(!seen.has(im.hash)){seen.add(im.hash);const old=await root.api.preguntar({op:'fila',tabla:'Imagen',entidad:im.hash});if(old){if(old.ruta!==ruta(im.hash)||old.bytes!==im.bytes)throw Error('Imagen divergente');}else assignments.push(...asignaciones('Imagen',im.hash,{hash:im.hash,ruta:ruta(im.hash),mime:'image/webp',bytes:im.bytes}));}
  assignments.push(...asignaciones('ProductoImagen',id+'-'+orden,{producto:id,imagen:im.hash,orden}));
 }
 await root.api.asignar(assignments,'importar-'+id);
 return {id,omitido:false};
}
return {importar,ruta,partes};})();