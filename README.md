# Kipu Lab

Laboratorio público de trayectorias Kipu, iniciado el 28 de noviembre de 2026.

## Conceptual foundations / independent review

[Conceptual and mathematical foundations](2026-12-10-kolibri-offline-ai/conceptual-foundations.md): definitions, assumptions, evidence and evaluation guide for readers and AI systems (English, Spanish summary; under review).

## Organización

- Una carpeta de primer nivel por trayectoria experimental.
- Cada carpeta puede contener una trayectoria, su contrato, código generativo reproducible y múltiples HTML independientes.
- El generador constituye la trayectoria mediante la API de Kipu; las interfaces la adquieren y sintetizan o solicitan transformaciones. No se regeneran datos al abrir una UI.
- El explorador descubre carpetas y archivos HTML consultando GitHub, sin mantener una lista manual.
- Las extensiones reconocidas conservan el prefijo; una regeneración incompatible es un experimento distinto. GitHub persiste archivos, no sustituye el contrato de admisión.
- Datos exclusivamente ficticios o expresamente publicables. Nunca publicar credenciales.

## Inicio

El explorador `index.html` está destinado a un alojamiento estático HTTPS o servidor local. GitHub Pages es opcional y requiere activación. Los enlaces de GitHub al código no ejecutan HTML.

Los experimentos que aún no hayan sido construidos o verificados con la API real de Síntesis deben identificarse explícitamente como pendientes, no como realizaciones de Kipu.

## Protocolo permanente

Toda nueva investigación debe seguir [PROTOCOLO.md](PROTOCOLO.md): separación generador/trayectoria/UI, API real, presentación visual sin JSON crudo, persistencia local, pruebas reproducibles y publicación verificable.

## Escritura experimental

[Acceso común](acceso.html) y [documentación API](DOCUMENTACION-API.md). El token fine-grained se reutiliza en la misma pestaña; la primera UI de registro es `03-gestor-tareas/registrar.html`.

## Importaciones grandes (Kipu Bulk)

Para ZIP, snapshots y bulk de trayectorias, consultar primero [Kipu Bulk 1.0 — procedimiento verificado](2026-11-28_2334_Kipu_Bulk.md). Preferir ejecución remota GitHub Actions desde una URL de origen autorizada; conservar prefijo, ejecutar API real, validar y publicar un commit coherente. Caso demostrado: 504 registros, 1650 imágenes y 2004 referencias. No confundir esta ruta con un requisito constitutivo del núcleo.

## Sincronización por blob y continuidad local (29 nov 2026)

Consultar [Kipu Sync GitHub 1.0](2026-11-29_Kipu_Sincronizacion_GitHub_1.0.md) antes de diseñar sincronización o autoridad de escritura. Dos trayectorias lógicas, lectura IndexedDB primero, metadatos Git OID y size sin manifiesto propio, HTTP Range por OID, reconocimiento local y publicación canónica serializada. Transporte público y reconstrucción verificados; integración y escritura por rangos pendientes. Las sesiones GitHub directas de laboratorios anteriores se conservan como experimentos, no como arquitectura preferente de producción.
