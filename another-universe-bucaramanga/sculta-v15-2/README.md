# Another Universe / 15 — Sculta
Piloto derivado de la edición 12; las otras versiones no se modifican. La cartografía OSM, lugares Overture, fachadas y controles siguen siendo los de la edición 12.
- Las huellas y alturas se traducen a Sculta-Pipe (extrude2d) y se registran por sector en IndexedDB, bajo au15/recipes/. Los cambios en los insumos añaden una revisión. Es una trayectoria experimental JSON local, no un archivo K5B ni una escritura a una autoridad Kipu.
- El worker carga el WASM real de Forma/Sculta v0.4.6, genera STL por edificio y devuelve triángulos en memoria. La geometría no se guarda ni descarga del servidor. Las paredes y techos se sustituyen por sector; si un edificio falla se mantiene su geometría original. La UI informa los fallos. Las fachadas, ventanas, suelo y entidades permanecen en el renderizador original.
- El motor es CPU. El juego usa WebGL/Three.js para la visualización interactiva, con GPU integrada o software si el navegador lo soporta. El servicio worker cachea el motor y el shell, e IndexedDB conserva los datos de sectores visitados. No garantiza acceso offline a zonas nuevas ni mando WebRTC sin conectividad.
- Prueba real reproducible: node another-universe-bucaramanga/sculta-v15/test.mjs. Comprueba extrusión cóncava, ejes, determinismo, historial. No afirmar ejecución antes de verificar.
- Licencias: Sculta GPL-3.0-or-later, código de integración nuevo GPL-3.0-or-later. Se incluye licencia de motor y fuente exacta correspondiente: https://github.com/wrong-nebula/sculta/tree/v0.4.6. El código de esta integración y la copia del frontend están en esta carpeta; cartografía ODbL y demás atribuciones conservadas.
- Peso binario upstream: 1.465.994 bytes en esta versión, no el tamaño de toda la aplicación.

El lector ejecuta la última revisión de recetas resuelta desde IndexedDB; el historial no guarda mallas. El identificador de base se limita a edición, sector e índice de generación; no es un ID OSM original.

## 15.1
Módulos navegador .js con URLs absolutas calculadas desde document.baseURI (evita MIME y resolución ambiguos), control compartido fuera de la clausura del renderer, degradación a V12 si los módulos no cargan, caché nueva y navegación con prioridad red. El código del motor no cambia.

## 15.2 — prueba visible sin respaldo
Modo inicial Gemini + Sculta: solo aparecen edificios candidatos con fachada de Gemini y generación WASM exitosa (cuerpo y todos los detalles). Usa observaciones publicadas V12, no nuevas llamadas API. Rasgos normalizados se convierten en prismas reales, no texturas; color aproximado, altura fuente o estimación, no fidelidad certificada. Otros modos: vacío, todas las huellas mediante Sculta, original V12 separado. Las colisiones de edificios se desactivan en modos de demostración para evitar obstáculos invisibles. Los registros de instrucciones contienen evidencia, código y partes; no mallas. El botón ARZO salta a una posición aproximada cercana a la asociación candidata.
