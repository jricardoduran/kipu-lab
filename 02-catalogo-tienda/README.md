# 02 — Tienda Aurora

Primera trayectoria nueva generada desde ChatGPT utilizando los módulos originales de Kipu Síntesis 1.0.0. Datos ficticios. Dos UI sin JSON visible, CSS y SVG locales, sin CDN ni dependencias externas de presentación.

- catalogo.html: catálogo, búsqueda, filtros, ordenación, indicadores.
- inventario.html: inventario, alertas, ventas y distribución por categorías.
- fuente.js: adquiere un corte Git explícito, reconoce K5B mediante el núcleo, consulta el ambiente y conserva binario en IndexedDB. Descarga completa; rechaza reemplazo de prefijo. Fallback de red a caché o a Pages si no existe caché.
- generador.cjs, contrato.json y semilla.json: materiales de constitución; no los carga ninguna UI. Generar localmente con Node 22 (node generador.cjs). No regenerar una trayectoria ya extendida como si fuera una extensión.
- pruebas.json: resultados de generación, restauración y rechazo de venta sin stock, ejecutados con módulos originales y adaptaciones de APIs de entorno (SHA-256 comprobado con vector abc, UTF-8 y clonación en memoria). La ejecución física de las nuevas UI se debe verificar aparte.

Trayectoria: 23 anexos, 8053 bytes, 9 productos, 4 ventas, 82 unidades, ventas COP 597500. Precios efectivos, disponibilidad y valor a costo se derivan por el ambiente. Los indicadores agregados se calculan en la UI a partir de filas consultadas. No hay escritura desde navegador.

## Uso de la API (Síntesis 1.0.0)

Cargar `original/k2p.js`, `original/k4b.js`, `original/k5b.js`, `almacen.js`, `nucleo.js`, `ambiente.js`, `recursivo.js`, en ese orden, en HTTPS o localhost. Restaurar una trayectoria en almacén vacío, no ejecutar el generador desde una UI. Ejemplo de lectura:

```js
const store = Nucleo.memoria();
const bytes = new Uint8Array(await (await fetch('trayectoria.k5b')).arrayBuffer());
await Nucleo.restaurar(store, bytes, Ambiente.usar(Nucleo));
const root = Recursivo.conectar(Nucleo, Ambiente, store);
const corte = await root.head();
const tablas = await root.api.preguntar({op:'tablas'});
```

El corte Kipu contiene count, size y cutHash y no es el SHA Git. El adaptador de adquisición fija el commit remoto y conserva localmente el material reconocido. Las consultas históricas pueden recibir el corte exacto. Para modificar una trayectoria se restaura el material vigente y se invoca el contrato; nunca se vuelve a ejecutar el generador sobre el archivo vigente. Se verifica prefijo y concurrencia antes de publicar. Para más detalles, [protocolo API común](../DOCUMENTACION-API.md).

```js
const productos = await root.api.preguntar({op:'filas',tabla:'Producto'});
const ventas = await root.api.preguntar({op:'filas',tabla:'Venta'});
const contratos = await root.api.preguntar({op:'contratos'});
// Ejemplo de intención de escritura en memoria, no publicada:
await root.api.invocar({contrato:'vender',args:{sku:'HOG-001',cantidad:1}},'ejemplo-venta-1');
const extendida = await root.exportar();
```
Contratos: registrar (sku y parámetros), mover (sku, delta), vender (sku, cantidad). La venta verifica disponibilidad y conserva precio efectivo y total; el stock se descuenta mediante contrato. Las UI existentes son de lectura y consultan precios efectivos y valores derivados; no recalculan reglas de venta. El ejemplo de extensión es ilustrativo y no publica por sí mismo.
