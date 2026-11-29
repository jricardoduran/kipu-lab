# 03 — Flujo · Gestor de tareas

Trayectoria autónoma K5B de Síntesis 1.0.0. 30 tareas, 6 personas, 3 proyectos, 43 transiciones, 76 anexos y 21 473 bytes. Datos ficticios.

## Interfaces
- kanban.html: cuatro estados, filtros combinables, tarjetas y detalle con historial.
- lista.html: tabla, búsqueda, filtros y ordenamiento; detalle compartido.
- progreso.html: cumplimiento, esfuerzo estimado, distribución por proyecto/persona, evolución y actividad reciente.

Las UI consultan Tarea, Persona, Proyecto y Cambio mediante la API real; no cargan la semilla ni ejecutan el generador. Agregaciones, filtros y alertas son proyecciones de presentación; la historia y los derivados completada/cambios provienen de Kipu. La evolución diaria se reconstruye de los eventos constituidos, no es un porcentaje de esfuerzo medido. Fechas YYYYMMDD naturales, ordenadas por contrato; la validez completa del calendario no está implementada. Vencimientos según America/Bogota. No hay edición desde navegador en esta versión. Las transiciones permitidas están en contrato.json; se registra el cambio de estado y el acontecimiento en una sola admisión.

## Reproducción y verificación
Node 22: node generador.cjs (verifica sin sobrescribir); node generador.cjs --escribir (solo para regenerar el experimento original, nunca una extensión). pruebas.json registra 12 pruebas ejecutadas en V8 con adaptaciones de APIs del entorno; el mecanismo original no se modificó. Pendiente verificar Node 22 y navegador/IndexedDB de manera independiente. CSS local, sin CDN. El adaptador fuente conserva el binario reconocido localmente y comprueba el prefijo antes de reemplazarlo. Adquisición completa, no por sufijo.
