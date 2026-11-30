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

El segundo lote extendió el piloto a 10 productos (2 variantes autónomas), 12 WebP únicos y 13 referencias; 11 anexos, 20362 bytes. Ver prueba-lote-02.json. Se comprobó que una foto compartida no se duplica físicamente. El resto del snapshot se publicó posteriormente mediante Actions (ver resultado final).

Importador: abrir importador.html, configurar sesión GitHub, seleccionar ZIP original desde Drive, pulsar siguiente lote o importar todo lo pendiente. El lector ZIP STORE usa File.slice, índice central y valida SHA-256 del JSON y de cada archivo. Prueba real en Node 22 sobre archivo original: 504 registros, 1650 imágenes verificadas y 2004 referencias; máxima lectura individual 2117831 B. El archivo ZIP no se sube al repositorio. La importación conserva 504 registros de origen, incluidos 14 padres que se ocultan por defecto. Hasta 10 registros por commit y objetivo de 40 imágenes distintas por lote. Los blobs se verifican con SHA-1 Git y se espacian las escrituras; si hay un error, se suspende. La publicación del lote se realiza mediante árbol/commit/ref y no permite sobrescribir una rama avanzada. El navegador real y la publicación masiva con token de usuario quedan por verificar; la prueba de Node fue del lector parcial, no del transporte real desde navegador.

## Extensión del esquema: textos largos

El núcleo permite texto no vacío de hasta 4096 bytes UTF-8. Se detectaron tres campos largos en dos productos: W-66617 descripción (5475 B); W-47251 descripción y descripción corta (4252 B cada una). El adaptador declara TextoProducto solo cuando es necesario, con referencia al Producto, campo, orden y texto de hasta 4096 B por fragmento. El valor completo se reconstruye concatenando sus fragmentos; no se cambia el tipo del vector original ni se truncan datos. La declaración original se conserva, la extensión se admite mediante api.importar, y cada producto sigue siendo un único anexo de datos. El archivo extension-textos.json documenta la extensión. La primera ejecución en Actions confirmó la descarga directa sin credenciales desde Drive y la preparación del ZIP, pero abortó por la longitud del texto sin publicar cambios. La segunda ejecución verificó los textos completos y publicó el catálogo.

## Resultado final

Importación completa confirmada mediante GitHub Actions, Node 22 y WebCrypto nativa. 504 registros, 124 variantes autónomas, 14 padres históricos, 1650 WebP originales, 2004 referencias, 6 fragmentos de texto, 506 anexos y 1746722 bytes. Prefijo preservado, restauración exacta y reimportación sin cambios. Ver prueba-importacion-completa.json y [ejecución](https://github.com/jricardoduran/kipu-lab/actions/runs/46222300991). No hace falta repetir la importación. Las imágenes se cargan desde Pages por ruta de contenido y, si falla, desde el commit Git fijado. La primera prueba visual del lote piloto confirmó 10 tarjetas y KPI; no confirmó fotos. La prueba visual final y escritura real desde navegador siguen pendientes hasta comprobación expresa.

## Vistas adicionales (experimento de proyección)

- catalogo-continuo.html: todos los productos comerciales en una sola cuadrícula, sin paginación, fotografías loading=lazy y content-visibility para tarjetas fuera de pantalla; búsqueda y filtro, opción de incluir 14 padres históricos. Muestra coordenada Producto/posicion (base cero) devuelta por api.preguntar({op:'filas',tabla:'Producto'}). No se deriva del índice visual.
- catalogo-agrupado.html: vista lógica con umbral inicial 80%, ajustable 70–100%. Normaliza minúsculas, tildes, puntuación y espacios; conserva números y palabras. S(a,b)=1−Levenshtein(a,b)/max(|a|,|b|), para nombres no vacíos. En orden ascendente de posición real, añade un producto al grupo admisible con mayor similitud mínima; empate: primero por posición. Todos los pares del grupo deben satisfacer umbral (no agrupación transitiva por cadena). Representante = menor posición del grupo. Selector individual por posición, SKU si existe, ID de origen como etiqueta; cambiar selector cambia nombre, foto, precio y detalle. Buscar/filtrar después de agrupar muestra grupos completos con al menos una coincidencia. Los grupos son proyecciones dependientes del umbral y corte, no identidades permanentes ni equivalencias comerciales. Las coordenadas individuales sí son estables dentro de esta trayectoria. No se crean filas ni anexos, no se cambia el núcleo, no requiere token.
- Prueba reproducible: node prueba-vistas.cjs (Node 22); workflow .github/workflows/kipu-vistas.yml de solo lectura. Valida posiciones usando consulta individual por número, partición sin duplicados, mínimo entre pares, determinismo y conservación exacta del corte. La prueba de navegador es independiente.

## IndexedDB antes de uso (regla estricta)

Las cinco vistas de catálogo y edición comparten fuente.js y fotos-locales.js. La trayectoria adquirida se guarda en entrada (IndexedDB kipu-kobalt-store), se relee, se reconoce mediante API real, se materializan Producto/Imagen/ProductoImagen/Categoria y descripciones, y se guarda atómicamente el material y las tablas en catalogo. Solo después de releer ese registro se entrega a la UI. Si el corte Git coincide se lee directamente la proyección persistida; si no hay red se utiliza el último corte local, sin bypass en RAM. Un candidato divergente se rechaza. No se necesita reconstruir la trayectoria para cada lectura local. Fotos: adquisición diferida por hash, SHA-256 y tamaño verificados, guardado de Blob en fotos y relectura previa a URL.createObjectURL. Las etiquetas img no reciben URL remota; CSP img-src blob:. Cinco solicitudes simultáneas como máximo, deduplicación de solicitudes por hash, liberación de URL al retirar tarjeta. No descarga automáticamente los 132 MB: almacena las fotos solicitadas, no todas por anticipado. Si falla IDB no se presenta el material recién adquirido. Datos persistidos sujetos a cuota y políticas de almacenamiento del navegador. No se instala Service Worker: abrir el HTML sin red depende de que el navegador disponga de los archivos de aplicación. Importador: lectura de estado desde proyección persistida; planificación de escrituras y validación CAS requieren adquisición remota vigente y estado temporal independiente, no se muestran datos no reconocidos localmente.

El catálogo agrupado ofrece Ver N productos: abre cuadrícula de todos los integrantes (foto, posición, SKU/ID, precio y categoría), con acceso individual y retorno al grupo. No se modifica la trayectoria ni el algoritmo de agrupación.

## Tienda moderna (tienda.html)

Portada comercial responsiva sobre la misma trayectoria y IndexedDB `kipu-kobalt-store`. Primero presenta la proyección local reconocida (KipuSource.local), luego intenta actualizar mediante KipuSource.load y solo vuelve a materializar si cambia el corte. Reutiliza KipuFotos para fotos verificadas, persistidas y releídas como Blob; CSP impide imágenes de red directas. No añade filas, modifica contratos ni requiere token. Hero y selecciones extraídos de productos reales; categorías si existen y colecciones temáticas calculadas por búsqueda de nombre, no categorías canónicas. Agrupación 80% existente, individual, búsqueda, orden, 40 tarjetas iniciales ampliables, detalle con selección de cada producto y galería. Precios desconocidos no inventados; stock histórico no se presenta como disponibilidad actual; no hay checkout ni venta real. El HTML y scripts se sirven por Pages; sin Service Worker no se promete arranque offline frío. Prueba Chromium independiente mediante workflow kipu-tienda.

## Editor local de parámetros

[editor-local.html](editor-local.html): SKU/precio, vectores reales, fotos locales, intenciones K5B append-only en IndexedDB, envío exclusivamente a autoridad configurable, pendiente hasta decisión canónica. [Protocolo propuesto y límites](EDITOR-LOCAL.md). No se modifica C ni se implementa escritura directa GitHub.

## Ausencia constitutiva y residuo mínimo · 30 nov 2026

[Corrección doctrinal](2026-11-30_Kipu_Ausencia_y_Residuo_Minimo.html): la existencia de un valor emerge del dominio del vector reconocido. No introducir banderas de asignación ni valores ficticios. `precioAsignado` pertenece al perfil legado del catálogo y requiere transición semántica compatible; no se ha cambiado el binario ni los lectores actuales. Distinguir geometrías comerciales parciales y vectores topológicos densos.
