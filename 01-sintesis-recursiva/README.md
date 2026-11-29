# Experimento 01 — Síntesis recursiva

Trayectoria original `fixtures/recursiva-1.0.0.k5b` (12 988 bytes), incluida en la entrega Kipu Síntesis 1.0.0 del 28 de noviembre de 2026. No es una trayectoria JSON simulada. Los siete módulos de ejecución provienen sin modificación de ese paquete; la extracción de los doce materiales se comprobó por tamaño y CRC32 del ZIP.

- `estructura.html` y `cortes.html`: dos preguntas independientes sobre la misma trayectoria; adquieren el corte Git fijado y reconocen el corte Kipu. Conservan el binario en IndexedDB; el material se reconstruye en memoria. Las novedades se descargan completas y se verifica el prefijo local; todavía no existe adquisición por sufijo.
- `prueba-recursiva.cjs`: código original de las pruebas que generaron el fixture. Se conserva separado de las UI. Ejecutar con Node 22 desde esta carpeta; puede regenerar el fixture. Las pruebas originales no se han vuelto a ejecutar para esta publicación.
- No se permite escritura desde estas UI. No se ejecutan consultas de funciones JS particulares; Síntesis no constituye un sandbox. Solo cargar materiales confiables.

Para abrir los HTML, activar GitHub Pages o servir un checkout local mediante HTTP. Los enlaces raw no ejecutan HTML. La ejecución física de estas dos UI y de IndexedDB todavía necesita verificación.
