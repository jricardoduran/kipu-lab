# 02 — Tienda Aurora

Primera trayectoria nueva generada desde ChatGPT utilizando los módulos originales de Kipu Síntesis 1.0.0. Datos ficticios. Dos UI sin JSON visible, CSS y SVG locales, sin CDN ni dependencias externas de presentación.

- catalogo.html: catálogo, búsqueda, filtros, ordenación, indicadores.
- inventario.html: inventario, alertas, ventas y distribución por categorías.
- fuente.js: adquiere un corte Git explícito, reconoce K5B mediante el núcleo, consulta el ambiente y conserva binario en IndexedDB. Descarga completa; rechaza reemplazo de prefijo. Fallback de red a caché o a Pages si no existe caché.
- generador.cjs, contrato.json y semilla.json: materiales de constitución; no los carga ninguna UI. Generar localmente con Node 22 (node generador.cjs). No regenerar una trayectoria ya extendida como si fuera una extensión.
- pruebas.json: resultados de generación, restauración y rechazo de venta sin stock, ejecutados con módulos originales y adaptaciones de APIs de entorno (SHA-256 comprobado con vector abc, UTF-8 y clonación en memoria). La ejecución física de las nuevas UI se debe verificar aparte.

Trayectoria: 23 anexos, 8053 bytes, 9 productos, 4 ventas, 82 unidades, ventas COP 597500. Precios efectivos, disponibilidad y valor a costo se derivan por el ambiente. Los indicadores agregados se calculan en la UI a partir de filas consultadas. No hay escritura desde navegador.
