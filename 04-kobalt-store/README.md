# 04 — Kobalt Store, comercio histórico

Piloto de importación de datos reales desde Kobalt_Store_snapshot_2026-11-19.zip (135230797 B, SHA-256 a331e11e52281724af743e90feb99732c7a38e5d5a8cf2d8d5446811ea304e56). JSON generado 2026-02-24; no representa inventario vigente. 504 registros de origen (366 simples, 124 variaciones, 14 padres), 1650 archivos WebP únicos, 2004 referencias. La trayectoria anterior del ZIP no se usa ni se modifica.

## Identidad plana
Cada woo_id es W-<woo_id>, sin depender de SKU ni padre. Una variante es un Producto completo. Conservamos tipoOrigen y padreOrigen como procedencia, sin construir relaciones constitutivas padre/variación. Los 14 registros padre se conservan al importar, pero el catálogo los oculta por defecto para no presentarlos como unidades comerciales adicionales; se pueden ver con un filtro. Las agrupaciones futuras serán proyecciones lógicas. SKU vacío y categoría desconocida quedan sin dimensión asignada; precioAsignado=false distingue el valor desconocido del precio cero. El stock es histórico. Descripciones HTML se guardan como texto; nunca se inyectan como HTML de origen en UI.

## API real Kipu Síntesis 1.0.0
Cargar original/k2p.js, original/k4b.js, original/k5b.js, almacen.js, nucleo.js, ambiente.js, recursivo.js, adaptador.js en ese orden, HTTPS o Node 22. Inicializar almacén vacío, restaurar y conectar:

```js
const store=Nucleo.memoria();
await Nucleo.restaurar(store,new Uint8Array(await (await fetch('trayectoria.k5b')).arrayBuffer()),Ambiente.usar(Nucleo));
const r=Recursivo.conectar(Nucleo,Ambiente,store);
const corte=await r.head();
const productos=await r.api.preguntar({op:'filas',tabla:'Producto'});
const fotos=await r.api.preguntar({op:'filas',tabla:'Imagen'});
const referencias=await r.api.preguntar({op:'filas',tabla:'ProductoImagen'});
const categorias=await r.api.preguntar({op:'filas',tabla:'Categoria'});
```
Constitución: root.api.importar(declaración, ID) sobre trayectoria nueva. Importación: ComercioImportador.importar(root,producto,imagenes) usa un único root.api.asignar(vector,ID) por producto, con imágenes y relaciones; no registra duplicados por woo_id. La importación supone la misma fuente histórica, no actualiza registros existentes. Cada imagen usa hash como identidad y conserva ruta y bytes; cada relación conserva su posición aun si la imagen se repite. El transporte debe validar SHA-256 del archivo antes de publicar. Ejemplo de edición:

```js
await r.api.invocar({contrato:'precio',args:{id:'W-47380',valor:79900}},'op-única-precio');
await r.api.invocar({contrato:'crearCategoria',args:{id:'C-ejemplo',nombre:'Juguetes'}},'op-única-cat');
await r.api.invocar({contrato:'categoria',args:{id:'W-47380',categoria:'C-ejemplo'}},'op-única-asignación');
const extendida=await r.exportar();
```
Ejemplo solo en memoria, no publicado. Para lectura histórica enviar corte exacto en pregunta. Para extender restaurar bytes vigentes, comprobar prefijo, no ejecutar generador desde UI. El generador Node recibe JSON {product,images} o arreglo de estos objetos (images: name, hash, bytes); opcional trayectoria existente y ruta de salida; no publica archivos ni verifica imágenes por sí mismo. El adaptador Git de lotes usa SHA-1 Git para blobs, SHA-256 de imagen, árbol, commit, actualización no forzada de rama y lectura de verificación. Reutiliza sesión del repositorio; evita límites de lectura de Contents API. Los editores realizan un contrato por producto y un commit por lote, sin modificar imágenes. No hay borrado de precios/categorías en v1.

## Estado inicial
Piloto W-47380, Rompecabezas de Metal 3D - 1, 2 imágenes WebP originales, 2 anexos, 4889 bytes. 8 comprobaciones del mecanismo real en V8 con adaptaciones de entorno. Pruebas navegador y escritura con token real pendientes. El archivo piloto privado de transferencia se creó en Drive; los archivos originales se publican como WebP, no base64. No confundir piloto con importación de todos los registros. Ver prueba-piloto.json. Ver ../DOCUMENTACION-API.md para seguridad y sesión compartida.

## Segundo lote y adquisición parcial

El segundo lote extendió el piloto a 10 productos (2 variantes autónomas), 12 WebP únicos y 13 referencias; 11 anexos, 20362 bytes. Ver prueba-lote-02.json. Se comprobó que una foto compartida no se duplica físicamente. El resto del snapshot aún no está publicado.

Importador: abrir importador.html, configurar sesión GitHub, seleccionar ZIP original desde Drive, pulsar siguiente lote o importar todo lo pendiente. El lector ZIP STORE usa File.slice, índice central y valida SHA-256 del JSON y de cada archivo. Prueba real en Node 22 sobre archivo original: 504 registros, 1650 imágenes verificadas y 2004 referencias; máxima lectura individual 2117831 B. El archivo ZIP no se sube al repositorio. La importación conserva 504 registros de origen, incluidos 14 padres que se ocultan por defecto. Hasta 10 registros por commit y objetivo de 40 imágenes distintas por lote. Los blobs se verifican con SHA-1 Git y se espacian las escrituras; si hay un error, se suspende. La publicación del lote se realiza mediante árbol/commit/ref y no permite sobrescribir una rama avanzada. El navegador real y la publicación masiva con token de usuario quedan por verificar; la prueba de Node fue del lector parcial, no del transporte real desde navegador.
