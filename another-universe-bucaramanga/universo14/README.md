# Another Universe 14 — geometría primero

Piloto independiente del renderer 13. Alcance: las 18 cuadrículas enriquecidas ya existentes, 1.655 fragmentos geométricos, 415 alturas disponibles, seis superficies gráficas candidatas. No es toda la ciudad. Conserva las fuentes Overture, OSM, Google Open Buildings y Mapillary; no se ejecuta Gemini.

## Contratos
- `catalogo.json`: proyección del índice de cuadrículas y revisiones actuales.
- `proyecciones/<sector>/<hash>.json`: calles, verdes y objetos. Un objeto es [n,h,x1,y1,...] con unidades decímetros, origen local de la celda de 192 m, h=null cuando desconocida. La altura visual provisional es 3,2 m y se diferencia por color. Un objeto es una figura/fragmento de huella, no necesariamente edificio completo ni identidad física confirmada.
- `registros/<sector>/<hash>.json`: n, referencia de origen y método de altura; las referencias retiradas se conservan y no se reutilizan. Identidades locales y estables mientras la identidad de fuente se mantenga; no hay resolución automática de cambio de IDs o divisiones.
- `capas/<sector>/<hash>.json`: cara (índice de arista de esa revisión geométrica), intervalo, altura, rectángulo de atlas, referencia de foto. La biblioteca SVG y atlas existentes se reutilizan. Asociaciones experimentales, no verificadas.
- `trayectorias/<sector>/<hash>.json`: eventos inmutables con referencia a revisión previa y a los documentos derivados. Cabezas de sector y catálogo son proyecciones mutables; no se borra la historia.
- Revisiones de contenido independientes por geometría, registro y arte. Editar arte no cambia el hash de geometría si sus datos no cambian. Una cara numérica debe referenciar la revisión geométrica; no se garantiza que una arista conserve su número si cambia la huella.
- `constituir.mjs`: compilador Node, reejecutable; si los insumos no cambian no crea registros nuevos. `datos.mjs`: adquisición, IndexedDB, selección espacial. `juego.mjs`: renderer desde cero, selección, colisión de huella, vistas 2D/2.5D/calle, movimiento básico. `index.html`: UI. Three.js local si existe, CDN alternativo.

## Carga
Solo catálogo y proyecciones de cuadrículas próximas; radio dependiente de cámara. Se descartan mallas distantes. Proyecciones inmutables en IndexedDB. Las capas se descargan solo al activarlas; los registros cuando se inspecciona un objeto, las fotos solo por acción explícita. El renderer no solicita las descripciones completas de Gemini. Botón red: no para reutilizar datos cacheados dentro de la página ya cargada; no es aún una PWA completamente offline. Geometría neutra, sin detalles procedurales. El modo vehículo es movimiento rápido, no simulación de tráfico, entregas ni mando remoto. Los juegos 01–13 permanecen intactos. No se ha medido rendimiento en teléfonos; el renderer todavía usa mallas individuales por objeto.

## Validación
Primera constitución y prueba Chromium exitosas: 109 objetos al primer sector, 11.202 bytes de datos de aplicación adquiridos a ese instante, 0 capas, sin solicitudes de registros ni fotos; activación de capas, selección 7_4/65, foto por botón, caché y modo 3D. Prueba no equivale a verificación visual de fidelidad urbana. Cambios posteriores de revisiones independientes y render bajo demanda requieren prueba adicional. El tamaño informado por el HUD no incluye HTML, JS, Three.js o las imágenes descargadas directamente por el navegador.

Entrada: https://jricardoduran.github.io/kipu-lab/another-universe-bucaramanga/universo14/
