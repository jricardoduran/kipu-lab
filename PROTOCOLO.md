# Protocolo permanente de experimentación — Kipu Lab 1.0

Fecha: 28 de noviembre de 2026 (Colombia).

Este protocolo es la referencia de trabajo para nuevas solicitudes de experimentos en Kipu Lab. Leerlo antes de constituir o modificar un proyecto. Una instrucción específica posterior puede modificar el protocolo, dejando explícita la excepción.

## 1. Unidad de investigación
Una carpeta de primer nivel por trayectoria independiente, con nombre estable. Una trayectoria puede servir a múltiples interfaces. No crear una trayectoria nueva solo para una vista adicional. El explorador debe descubrir proyectos y HTML automáticamente, sin registro manual.

## 2. Separación de responsabilidades
- Plan: pregunta de investigación, estructuras, contratos, invariantes y datos de prueba.
- Generador: código reproducible separado de las UI, que utiliza la API real de Kipu; registrar la versión de Síntesis utilizada. Conservar declaración y semilla cuando proceda.
- Trayectoria: binario K5B efectivamente producido por la API. No sustituirlo por JSON, mocks o datos hardcodeados en la interfaz.
- Fuente: adquirir la trayectoria identificando el corte remoto, reconocerla con el mecanismo real, preservar copia local en IndexedDB y distinguir red, caché y errores. No presentar el commit Git como corte Kipu.
- Síntesis: consultar el ambiente compatible; las reglas de dominio pertenecen al mecanismo constituido. La UI puede calcular agregados de presentación, identificándolos como tales.
- UI: HTML, CSS y JavaScript, preferentemente sin dependencias de construcción. Debe formular preguntas y presentar resultados de forma útil, visual, organizada, responsiva y agradable, tanto en móvil como escritorio. No mostrar JSON crudo como vista principal. Los detalles técnicos deben quedar en una sección opcional. Usar tarjetas, tablas, formularios, gráficos y estados según el dominio. CSS local por defecto; CDN opcional, con decisión explícita.
- Persistencia/publicación: GitHub y GitHub Pages. No exigir que el usuario descargue archivos ni edite el explorador para incorporar un proyecto nuevo.

## 3. Escrituras y continuidad
La lectura no regenera ni escribe la trayectoria. Una UI de escritura debe formular operaciones o solicitudes mediante la API/contrato; nunca alterar bytes arbitrariamente. Distinguir una intención, su admisión y su efecto. Si se extiende una trayectoria existente, comprobar el prefijo reconocido y concurrencia sobre el corte esperado. Regeneración incompatible significa nuevo experimento o reemplazo explícitamente autorizado, no extensión. No publicar tokens ni secretos; usar datos ficticios o expresamente publicables.

## 4. Rigor de comprobación
Antes de publicar, según corresponda: ejecutar el generador, consultar resultados mediante la API real, comprobar invariantes cuantitativos, restaurar y comparar bytes, ensayar rechazos sin efecto y continuidad. Conservar resultados y procedimiento reproducible. Verificar publicación y descubrimiento; comprobar despliegue Pages y navegador cuando sea posible. Distinguir pruebas del mecanismo, sintaxis, pruebas de navegador, IndexedDB y verificación visual. No declarar una prueba ejecutada si solo se inspeccionó el código. Explicitar adaptaciones del entorno, limitaciones, decisiones y errores corregidos. No sustituir el mecanismo real por una simulación cuando no se pueda ejecutar.

## 5. Entrega
Publicar generador, trayectoria, módulos necesarios, UI, documentación y resultados de pruebas. Dar enlaces directos de uso (Pages) y código (GitHub); indicar si despliegue o pruebas siguen pendientes. Mantener experimentos anteriores intactos salvo solicitud explícita. Priorizar claridad conceptual y matemática, simplicidad y exploración de alternativas mediante pruebas.

## 6. Documentación autónoma y sesión común

Cada trayectoria debe explicar por sí misma cómo utilizar la API real (inicialización, restauración, consultas, contratos, ejemplos, extensión, publicación y pruebas), incluso repitiendo conceptos generales. Ver [DOCUMENTACION-API.md](DOCUMENTACION-API.md). Las UI de escritura reutilizan el adaptador común por repositorio y una sesión de pestaña; no solicitan token por carpeta. No almacenar credenciales duraderas sin un diseño de seguridad explícito. Las vistas de lectura no necesitan token.

## Importaciones grandes (Kipu Bulk)

Para ZIP, snapshots y bulk de trayectorias, consultar primero [Kipu Bulk 1.0 — procedimiento verificado](2026-11-28_2334_Kipu_Bulk.md). Preferir ejecución remota GitHub Actions desde una URL de origen autorizada; conservar prefijo, ejecutar API real, validar y publicar un commit coherente. Caso demostrado: 504 registros, 1650 imágenes y 2004 referencias. No confundir esta ruta con un requisito constitutivo del núcleo.


## Lectura local obligatoria: IndexedDB antes de presentación

Toda UI de trayectoria debe adquirir el material, persistirlo en IndexedDB, releerlo para reconocerlo con la API real, persistir las proyecciones requeridas y leerlas desde IndexedDB antes de renderizar. Las imágenes/archivos solicitados se verifican por hash y tamaño, se guardan y se releen desde IndexedDB antes de usarlos (Blob URL para fotos); no enlaces remotos directos en img ni fallback silencioso a RAM cuando falla el almacenamiento. Adquisición diferida permitida; no implica precargar todos los archivos. Los candidatos no reconocidos no reemplazan cortes válidos. Validación de escrituras y CAS independiente de la lectura UI. Sin Service Worker por defecto. Comprobar almacenamiento, restauración y lectura sin red de datos con pruebas reales de navegador cuando sea posible. Ejemplo: 04-kobalt-store/fuente.js y fotos-locales.js.

## Sincronización por blob y continuidad local (29 nov 2026)

Consultar [Kipu Sync GitHub 1.0](2026-11-29_Kipu_Sincronizacion_GitHub_1.0.md) antes de diseñar sincronización o autoridad de escritura. Dos trayectorias lógicas, lectura IndexedDB primero, metadatos Git OID y size sin manifiesto propio, HTTP Range por OID, reconocimiento local y publicación canónica serializada. Transporte público y reconstrucción verificados; integración y escritura por rangos pendientes. Las sesiones GitHub directas de laboratorios anteriores se conservan como experimentos, no como arquitectura preferente de producción.

## Webstrap y entorno local (ruta de acción)

Para la nueva etapa de servidor de entrada independiente de GitHub Pages, consultar [Kipu Webstrap — ruta de acción](2026-11-29_Kipu_Webstrap_Ruta_Accion.md). Reutilizar TOP32/FOLLOW y EMIT para releases aprobados, API real de Síntesis, IndexedDB obligatorio, sincronización por OID y rango, y autoridad de escritura separada. No modificar el núcleo ni desplegar servidor antes de verificar el piloto. La integración de estos mecanismos todavía es una propuesta.

## Ausencia constitutiva y residuo mínimo · 30 nov 2026

[Corrección doctrinal](04-kobalt-store/2026-11-30_Kipu_Ausencia_y_Residuo_Minimo.html): la existencia de un valor emerge del dominio del vector reconocido. No introducir banderas de asignación ni valores ficticios. `precioAsignado` pertenece al perfil legado del catálogo y requiere transición semántica compatible; no se ha cambiado el binario ni los lectores actuales. Distinguir geometrías comerciales parciales y vectores topológicos densos.
