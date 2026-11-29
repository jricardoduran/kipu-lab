# Experimento 01 — Síntesis recursiva

Trayectoria original `fixtures/recursiva-1.0.0.k5b` (12 988 bytes), incluida en la entrega Kipu Síntesis 1.0.0 del 28 de noviembre de 2026. No es una trayectoria JSON simulada. Los siete módulos de ejecución provienen sin modificación de ese paquete; la extracción de los doce materiales se comprobó por tamaño y CRC32 del ZIP.

- `estructura.html` y `cortes.html`: dos preguntas independientes sobre la misma trayectoria; adquieren el corte Git fijado y reconocen el corte Kipu. Conservan el binario en IndexedDB; el material se reconstruye en memoria. Las novedades se descargan completas y se verifica el prefijo local; todavía no existe adquisición por sufijo.
- `prueba-recursiva.cjs`: código original de las pruebas que generaron el fixture. Se conserva separado de las UI. Ejecutar con Node 22 desde esta carpeta; puede regenerar el fixture. Las pruebas originales no se han vuelto a ejecutar para esta publicación.
- No se permite escritura desde estas UI. No se ejecutan consultas de funciones JS particulares; Síntesis no constituye un sandbox. Solo cargar materiales confiables.

Para abrir los HTML, activar GitHub Pages o servir un checkout local mediante HTTP. Los enlaces raw no ejecutan HTML. La ejecución física de estas dos UI y de IndexedDB todavía necesita verificación.

## Uso de la API (Síntesis 1.0.0)

Cargar `original/k2p.js`, `original/k4b.js`, `original/k5b.js`, `almacen.js`, `nucleo.js`, `ambiente.js`, `recursivo.js`, en ese orden, en HTTPS o localhost. Restaurar una trayectoria en almacén vacío, no ejecutar el generador desde una UI. Ejemplo de lectura:

```js
const store = Nucleo.memoria();
const bytes = new Uint8Array(await (await fetch('fixtures/recursiva-1.0.0.k5b')).arrayBuffer());
await Nucleo.restaurar(store, bytes, Ambiente.usar(Nucleo));
const root = Recursivo.conectar(Nucleo, Ambiente, store);
const corte = await root.head();
const tablas = await root.api.preguntar({op:'tablas'});
```

El corte Kipu contiene count, size y cutHash y no es el SHA Git. El adaptador de adquisición fija el commit remoto y conserva localmente el material reconocido. Las consultas históricas pueden recibir el corte exacto. Para modificar una trayectoria se restaura el material vigente y se invoca el contrato; nunca se vuelve a ejecutar el generador sobre el archivo vigente. Se verifica prefijo y concurrencia antes de publicar. Para más detalles, [protocolo API común](../DOCUMENTACION-API.md).

```js
const interiores = await root.api.preguntar({op:'interiores'});
const tablasHija = await root.consultaRuta({trayectorias:['uno'],pregunta:{op:'tablas'}});
const recibos = await root.consultaRuta({pregunta:{op:'recibos'}});
const hija = root.abrir('uno');
const productos = await hija.api.preguntar({op:'filas',tabla:'Producto'});
const contratos = await hija.api.preguntar({op:'contratos'});
```
Las dos UI actuales son de lectura. Las preguntas estructurales de consultaRuta no realizan derivados de aplicación; para derivados, consultar api del ámbito correspondiente. Una modificación de hija debe admitirse por el padre. No hay formulario de escritura aquí.
