# 03 — Flujo · Gestor de tareas

Trayectoria autónoma K5B de Síntesis 1.0.0. Corte inicial: 30 tareas, 6 personas, 3 proyectos, 43 transiciones, 76 anexos y 21 473 bytes. Tras la extensión ChatGPT: 31 tareas, 77 anexos y 21 794 bytes. Datos ficticios.

## Interfaces
- kanban.html: cuatro estados, filtros combinables, tarjetas y detalle con historial.
- lista.html: tabla, búsqueda, filtros y ordenamiento; detalle compartido.
- progreso.html: cumplimiento, esfuerzo estimado, distribución por proyecto/persona, evolución y actividad reciente.

Las UI consultan Tarea, Persona, Proyecto y Cambio mediante la API real; no cargan la semilla ni ejecutan el generador. Agregaciones, filtros y alertas son proyecciones de presentación; la historia y los derivados completada/cambios provienen de Kipu. La evolución diaria se reconstruye de los eventos constituidos, no es un porcentaje de esfuerzo medido. Fechas YYYYMMDD naturales, ordenadas por contrato; la validez completa del calendario no está implementada. Vencimientos según America/Bogota. La edición de estados desde navegador todavía no está implementada; existe registro de nuevas tareas en registrar.html. Las transiciones permitidas están en contrato.json; se registra el cambio de estado y el acontecimiento en una sola admisión.

- registrar.html: formulario de creación de tareas con sesión GitHub común y verificación de publicación.

## Reproducción y verificación
Node 22: node generador.cjs (verifica sin sobrescribir); node generador.cjs --escribir (solo para regenerar el experimento original, nunca una extensión). pruebas.json registra 12 pruebas ejecutadas en V8 con adaptaciones de APIs del entorno; el mecanismo original no se modificó. Pendiente verificar Node 22 y navegador/IndexedDB de manera independiente. CSS local, sin CDN. El adaptador fuente conserva el binario reconocido localmente y comprueba el prefijo antes de reemplazarlo. Adquisición completa, no por sufijo.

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

## Consultas y contratos de Flujo

```js
const tareas = await root.api.preguntar({op:'filas',tabla:'Tarea'});
const personas = await root.api.preguntar({op:'filas',tabla:'Persona'});
const proyectos = await root.api.preguntar({op:'filas',tabla:'Proyecto'});
const cambios = await root.api.preguntar({op:'filas',tabla:'Cambio'});
const contratos = await root.api.preguntar({op:'contratos'});
const tarea = await root.api.preguntar({op:'fila',tabla:'Tarea',entidad:'T-031'});
```

Crear requiere id único, titulo, descripcion, proyecto y responsable existentes, prioridad Alta/Media/Baja, creado y vence como naturales YYYYMMDD, horas entero positivo. El estado inicial es Pendiente. Ejemplo en memoria (usar ID nuevo; no publica):

```js
const args = {id:'T-EJEMPLO',titulo:'Preparar informe',descripcion:'Ejemplo',proyecto:'PR3',responsable:'P3',prioridad:'Media',creado:20261128,vence:20261201,horas:2};
await root.api.invocar({contrato:'crear',args},'ejemplo-crear-1');
await root.api.invocar({contrato:'mover',args:{id:args.id,estado:'En progreso',fecha:20261129,nota:'Inicio'}},'ejemplo-mover-1');
const extension = await root.exportar();
```

El contrato mover permite Pendiente→En progreso→En revisión→Completada, retorno de revisión o completada a progreso, y progreso a pendiente. Estado y Cambio se incorporan juntos. No admite duplicados de tareas, referencias inexistentes, fechas retroactivas ni salto directo a completada. Fechas no validan todo el calendario por contrato. No se escriben datos directamente desde UI.

## Escritura publicada

La tarea T-031, Ricardo estuvo aquí, fue creada restaurando el binario existente e invocando crear mediante ChatGPT; no se regeneró. [Prueba de extensión](prueba-extension-chatgpt.json): 6 comprobaciones, +1 anexo, +321 bytes, prefijo idéntico, corte histórico 30 tareas. El informe pruebas.json sigue describiendo el corte inicial. El generador original reproduce exclusivamente la historia inicial; no ejecutar --escribir sobre la historia extendida.

## Escritura desde navegador

Abrir registrar.html, configurar acceso en ../acceso.html con token fine-grained de kipu-lab (Contents read/write, expiración corta). Volver en la misma pestaña. El formulario obtiene proyectos/personas desde la trayectoria y usa ID aleatorio estable durante el intento. Publicar realiza lectura fresca, invocación real de crear, validación del prefijo, PUT con SHA esperado y lectura de verificación del commit. No reintentar a ciegas tras fallo; buscar el ID. El token no se almacena en la trayectoria ni en código. No usar datos sensibles. La sesión compartida no está aislada de otros scripts del origen; no se guarda indefinidamente. La prueba con token real del usuario queda pendiente.
