# Kipu — sincronización por identidad de blob y continuidad local · 1.0

**Fecha:** 29 de noviembre de 2026 (Colombia). **Estado:** consolidación conceptual preferente; adquisición HTTP por rangos y reconstrucción binaria demostradas; integración completa nodo–autoridad todavía pendiente. No es una nueva versión del núcleo.

## 1. Principio de suficiencia

GitHub conserva y publica bytes. La autoridad reconoce, autoriza y constituye acontecimientos. El nodo adquiere, persiste, reconoce, deriva y utiliza. La UI pregunta al entorno local, nunca necesita una API comercial remota. Todo dato derivable del binario (número de registros, posiciones, cortes Kipu, tablas, vectores de parámetros, agrupaciones, estados de solicitudes) se calcula en local. No trasladar esta inteligencia al almacenamiento.

Git ya identifica cada blob por contenido y proporciona su longitud. Consultar el par (OID, size) del archivo vigente en la rama configurada mediante metadatos Git; no generar ni publicar otro archivo de hash, índice de cortes, manifiesto de actualidad o endpoint de conteo. Un árbol Git identifica también carpetas y descendientes, pero no hace falta observar todo el repo si todo cambio relevante queda representado en la trayectoria. Una modificación de UI o documentación no exige readquirir la trayectoria. No es necesario un repo por interfaz.

## 2. Objetos y responsabilidades

- C: trayectoria canónica, único escritor lógico autorizado, almacenada en GitHub. Contiene hechos reconocidos, solicitudes admitidas, decisiones y efectos; solicitud no equivale a efecto.
- C_j: prefijo de C adquirido y reconocido por nodo j. No es una tercera historia independiente ni se escribe para simular resultados.
- L_j: trayectoria local append-only de acciones, intenciones y conocimiento propio del nodo. Persiste en IndexedDB antes de transmitir. Identidad de solicitud = identidad estable de trayectoria local y posición constitutiva; distinguir nodo, usuario y credencial. Si se pierde/reconstituye L, asignar nueva identidad, no reutilizar posiciones antiguas.
- Derivados: tablas, vectores, offsets, índices, proyecciones y bandejas reconstruibles. No son fuentes constitutivas adicionales. Identificar producto por (trayectoria, tabla, posición) y no por índice visual. Las agrupaciones de variantes son lógicas.
- Archivos: recursos inmutables por hash de contenido, registrados/referenciados en C. Publicar referencia y recurso en un mismo commit coherente; nueva imagen implica nuevo hash y nuevo acontecimiento; no sobrescribir archivos referenciados.
- Autoridad: único canal de escritura; custodia token GitHub en servidor, autentica y autoriza solicitudes, valida contrato contra estado vigente, serializa por trayectoria y publica. GitHub no decide semántica. URL de autoridad estable; no es credencial. Adaptador de lectura separado de UI. Lectura directa pública cuando corresponda; lectura privada por canal autorizado. No exponer material privado para luego ocultarlo con filtros JS.

## 3. Evolución y simplificación

El 10 nov se distinguieron compromiso, solicitud y proyección. El 24 nov, Qipu Trayectorias y Coherencia 0.1.0 y M-E propusieron Q_j y R_j remotas por nodo más C (2N+1 archivos). El 27 nov, Migración entre trayectorias, se reconoció que solicitud, decisión y efecto pueden coexistir en C sin confundirse. El 29 nov consolidamos dos historias lógicas: C y L_j, con C_j como copia reconocida. Eliminar inicialmente Q/R remotas, cola local independiente, API de consultas comerciales, manifiestos redundantes y notificaciones obligatorias. La bandeja pendiente es una proyección. Conservar modelos anteriores como alternativas para ámbitos con necesidades particulares de privacidad, delegación o disponibilidad.

## 4. Flujo de lectura y sincronización

1. Abrir IndexedDB y utilizar primero el último estado reconocido. Si no hay génesis local válida, adquirir C completa y reconocerla antes de habilitar operaciones dependientes de ella.
2. En segundo plano mientras la app está activa, consultar los metadatos del blob de la ruta canónica: OID remoto h y tamaño remoto M. Git Trees devuelve sha y size sin cuerpo del blob; GraphQL Blob oid y byteSize es otra opción autenticada por comprobar en nuestro entorno. Resolver desde una referencia de rama vigente; fijar la versión por OID para evitar una carrera entre metadatos y descarga. El identificador de commit/árbol no es el identificador de archivo ni el corte Kipu.
3. En local conservar h_l, N = número de bytes del prefijo reconocido y corte/offset Kipu derivados. Si h_l=h y M=N, no transferir material. Si mismo OID y longitud inconsistente, tratar como error. Si M<N o M=N y OID distinto, no aceptar como extensión: divergencia o retroceso. Si no hay red, actualidad remota desconocida; seguir leyendo C_j. La igualdad es respecto de la versión observada, no una garantía de actualidad futura.
4. Si M>N, solicitar exactamente bytes N a M−1 inclusive; alternativamente bytes=N- sobre la versión inmutable. No hace falta pedir a GitHub qué registro ni qué corte corresponde al offset. N es un desplazamiento de bytes, no la cantidad de registros.
5. Guardar los bytes candidatos en área provisional IndexedDB, esperar commit de transacción y releer. Formar C'=C_j || delta; comprobar longitud M, coincidencia del prefijo y hash Git calculado localmente. En este repo SHA-1 Git = SHA1(ASCII("blob "+M+NUL) || C'), no SHA1 del contenido solo. La autoridad de metadatos remota proporciona el OID esperado; no se mantiene un hash paralelo remoto. SHA-256 adicional puede usarse en pruebas y por contrato. Validar marcos, encadenamiento y reglas Kipu; OID no sustituye autenticación/contrato.
6. Derivar en local nuevos registros, posiciones, vectores y proyecciones con API real. Si el núcleo/adaptador permite reanudar desde un checkpoint válido, procesar solo extensión. Si todavía no, reconstruir desde bytes locales sin readquirir prefijo. No afirmar procesamiento incremental ya demostrado por la prueba de transporte.
7. Promover atómicamente candidato reconocido, OID, longitud y derivados; nunca exponer un estado parcial ni retroceder ante sincronizaciones concurrentes. Leer la proyección persistida antes de renderizar. Si falla cualquier validación, conservar último estado reconocido y hacer visible el error. Transacciones IndexedDB y coordinación local entre pestañas.
8. Para imágenes: consultar referencia local por hash, buscar Blob en IndexedDB, si falta adquirir y comprobar longitud/SHA-256, guardar, esperar transacción, releer y mostrar mediante Blob URL. Deduplicar por hash; adquisición diferida permitida. No usar URL remota directamente en img ni fallback silencioso a RAM. Sin Service Worker obligatorio.

Invariante: C_j es prefijo de C para versiones compatibles; una extensión válida conserva todo byte anterior. La sincronización amplía conocimiento, no constituye hechos canónicos. Un binario completo recibido no se concatena como sufijo.

## 5. Transporte GitHub comprobado

Ruta preferente experimental para repos públicos:
GET https://api.github.com/repos/OWNER/REPO/git/blobs/OID
Accept: application/vnd.github.raw+json
Range: bytes=N-Mmenos1 (sustituir Mmenos1 por el entero M−1), o bytes=N-
Sin token en las pruebas ganadoras.

HTTP 206: comprobar longitud y Content-Range si accesible; si CORS oculta ese encabezado, comprobar longitud esperada, OID de la concatenación y reconocimiento local; validar comportamiento en navegador. HTTP 200: material completo, verificar hash, longitud y prefijo, extraer solo sufijo localmente. HTTP 416: comprobar versión/longitud, no interpretar automáticamente como igualdad. Otros errores, límites, truncamiento o divergencia: no promover. No reintentos agresivos. Si es necesario, fallback a Raw fijado al commit (no URL main mutable) o descarga completa verificada. Pages puede tener retraso de publicación. No asumir que headers de un endpoint prueban el comportamiento de otro.

Resultados de dos ejecuciones Actions sobre blob ebe19fdebdabe40dbac2095f0caf03b64b0bc564, 1.746.722 B, intervalo 1024–1151:
- Raw por commit/main, github.com/raw, Pages, API Blobs pública y Contents pública: 206 y 128 bytes exactos en ambas rondas. Raw con Origin también funcionó desde runner.
- Rango abierto desde 1746594: 206 y 128 bytes exactos en esas rutas. Rango fuera de archivo: 416. Sufijo sin offset bytes=-128: Raw respondió 501; Pages y APIs públicas 206.
- API Blobs y Contents autenticadas con GITHUB_TOKEN: 200 y archivo completo para intervalo explícito. No generalizar a otros tokens o repos privados. jsDelivr inconsistente (206 primera ronda, 200 segunda).
- Reconstrucción gestor de tareas: 21.473 B locales + 321 B transferidos = 21.794 B; reducción binaria 98,53%, OID Git y SHA-256 correctos. OID 5c2ff5c7eceb6a771c45e8f19a5fc6b7ccb43dad.
- Reconstrucción catálogo: 20.362 B locales + 1.726.360 B transferidos = 1.746.722 B; OID y SHA-256 correctos. No se descargó la versión final completa para reconstruir ninguno de estos casos.

Evidencias:
- [Laboratorio y resultados](https://github.com/jricardoduran/kipu-lab/blob/adb5ffcf3f46133022918454a52ffc0adb83988a/2026-11-29_Kipu_Range_Lab.md).
- [Workflow reproducible](https://github.com/jricardoduran/kipu-lab/blob/e2760316254730fa5703a87b6f1fc65daab5cba4/.github/workflows/kipu-range-lab.yml).
- [Primera ejecución](https://github.com/jricardoduran/kipu-lab/actions/runs/46276034158), [segunda ejecución y reconstrucciones](https://github.com/jricardoduran/kipu-lab/actions/runs/46276146255).
- [Antecedente de importación remota Kipu Bulk](https://github.com/jricardoduran/kipu-lab/blob/main/2026-11-28_2334_Kipu_Bulk.md).

## 6. Flujo de escritura

Una vez reconocida C_j, el nodo formula una intención contra referencias permanentes y contrato conocido. Registra primero q en L_j, confirma persistencia y deriva pendientes. Puede operar offline formulando intenciones; no afirmar compromiso firme antes del reconocimiento canónico. Envía q con su identidad de origen, destino, operación, argumentos y credencial a la autoridad. Puede incluir corte observado como contexto o precondición cuando el contrato lo requiera; un cambio irrelevante de OID no tiene por qué rechazar toda intención.

La autoridad recibe por cola/serialización por trayectoria, reconoce identidad y permisos, comprueba identidad de q y contenido (reintento idéntico frente a conflicto), reconoce C vigente, valida contrato y constituye solicitud/decisión/efecto según corresponda. Publicar extensión y recursos con comparación condicional del blob/ref esperado y sin force; comprobar estado publicado antes de confirmar. Una cola durable de transporte puede ser necesaria si se acusa recepción antes de publicar, pero no es una historia constitutiva alternativa. Un único proceso lógico no garantiza exclusión entre instancias: demostrar serialización y CAS. La respuesta HTTP es auxiliar; la evidencia definitiva está en C. Si se pierde respuesta después del commit, reenviar misma q: reconocer resultado previo, no duplicar efecto. Si se rechaza autenticación, error local no equivale a rechazo comercial definitivo; reautenticar o cancelar según contrato. Registrar decisiones legítimas con referencia de origen. No publicar secretos ni datos privados.

P_j = Q(L_j) \ D(C_j), usando identidades de solicitud y decisiones definitivas. Solicitud reconocida sin decisión sigue pendiente. Estados de transporte (enviando, error, recibido) son derivados/auxiliares, no efectos. C_j da realidad firme; una vista provisional puede incorporar pendientes de L_j claramente marcados, sin doble descuento ni entrega física automática. Convergencia: a igual contrato y prefijo canónico, mismos derivados firmes; las historias locales pueden diferir.

## 7. Polling y límites

Intervalo de 30 s como hipótesis de experiencia de usuario, no configuración universal. Son 120 consultas/h por nodo activo antes de otras solicitudes; considerar cuota anónima, ETag condicional, backoff, visibilidad de pestaña, coordinación entre pestañas y caché compartida en autoridad si hace falta. No confundir caché con frescura ni distribuir token GitHub a HTML. Preferir primero medir y ajustar, no crear intermediario por anticipado. Un servidor que obtiene toda la trayectoria y recorta sufijo no ahorra tráfico hacia GitHub: distinguir tramos de red. Git almacena blobs inmutables; escritura lógica append-only ya conocida, transferencia parcial por Git pack delta o PUT parcial no comprobadas. No incorporar hash/longitud de Kipu como metadato remoto redundante.

## 8. Alcance y próxima prueba

Comprobado: consulta sha/size desde árbol, rango público por OID, reconstrucción exacta de dos versiones históricas. Pendiente: consulta de metadatos mínima con navegador, CORS/headers, actualización incremental de intérprete, persistencia y promoción atómica en IndexedDB bajo interrupción, polling sostenible, autoridad real serializada con reintentos, permisos privados, escritura por delta Git. Las pruebas HTTP fueron en Actions, no navegador. La prueba Chromium de IndexedDB anterior (run 46228650010) terminó con fallo; no declarar que esa integración está validada hasta diagnosticar y repetir. No se modifica código ni datos al consolidar este documento.

## 9. Leyes de diseño e investigación

1. Leer primero en local; adquirir → persistir → releer → reconocer → materializar → persistir → utilizar.
2. Dos trayectorias lógicas, una realidad canónica; identidad por posición, solicitud distinta de efecto.
3. Observar el blob, no toda la infraestructura; utilizar OID y longitud existentes, sin metadatos redundantes.
4. Transferir solamente el residuo desconocido si el transporte lo permite; verificar reconstrucción y contrato antes de admitir.
5. No confundir ausencia de documentación con imposibilidad. Explorar rutas, probar bytes reales, repetir, registrar fallos y distinguir resultados experimentales de garantías del proveedor.

**Síntesis:** GitHub conserva. Autoridad constituye. Nodo reconoce y deriva. La UI utiliza IndexedDB. La sincronización adquiere el mínimo material desconocido, no replica la inteligencia del nodo.
