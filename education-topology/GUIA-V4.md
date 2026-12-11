# Kobalt Education · Guía pública explicativa de Kipu · v4

**Publicación:** 11 de diciembre de 2026, Colombia.  
**Sitio:** https://jricardoduran.github.io/kipu-lab/education-topology/  
**Dominio de demostración:** https://kobaltsoftware.co/education/  
**Realización vigente:** `cb03addace5e6daa34d8e040ff769d78ba38dee7cf6f5e49c96ccaeeb55fa886`  
**Corte topológico Kipu:** `count=4, size=781, cutHash=90af20553df8f0a5a40762acb01f8a99e8e93677f54250a7bc8fbae89e089967`

## Propósito editorial

Presentar Kipu desde un problema humano y educativo concreto, sin pedir al lector conocimientos previos de K5B, contratos o sintaxis. La claridad matemática se introduce después de la intuición y antes del laboratorio. No comenzar por enumerar mecanismos; distinguir problema, principio, ejemplo real, posible consecuencia pedagógica, evidencia y límite. Todo dato de los laboratorios de estudiantes es ficticio.

En lugar de afirmar que Kipu ya es una plataforma educativa o que resuelve problemas de Kolibri, explicar qué propiedades pueden resultar pertinentes para equipos que construyen herramientas educativas en contextos de conexión limitada.

## Investigación y documentación revisadas

### Bases públicas

- [Kipu: conceptual and mathematical foundations](../2026-12-10-kolibri-offline-ai/conceptual-foundations.md): historia reconocida, identidad, interpretación, preguntas, topologías, localidad, autoridad, cortes, cooperación y educación.
- [Atlas de ejemplos públicos](../2026-12-10-kolibri-offline-ai/example-atlas.md): matriz de implementaciones y laboratorios con estatus diferenciado.
- [Seven recent research directions](../2026-12-10-kolibri-offline-ai/research-directions.md): identidad, recuperación selectiva, conocimiento parcial, capacidades e IA local, coordinación y educación.
- [Explicador de arquitectura](../explicador-arquitectura/index.html): analogías didácticas y API real de tareas.
- [Síntesis recursiva](../01-sintesis-recursiva/README.md): trayectoria K5B original, interiores, cortes, reconocimiento.
- [Gestor de tareas](../03-gestor-tareas/README.md): vistas de Kanban, lista y progreso de una única historia, con datos ficticios.
- [Kobalt Store histórico](../04-kobalt-store/README.md): catálogo reconocido por API real y reutilización de recursos.
- [Kobalt Store mínimo](../05-kobalt-store-minimo/README.md): ausencia ≠ cero; no constituir lo derivable.
- [Investigación Kipu × Kolibri](../2026-12-10-kolibri-offline-ai/README.md): cuatro experimentos independientes y sus límites.
- [Protocolo Kipu](../PROTOCOLO.md): invariantes y normas de publicación; [documentación de API](../DOCUMENTACION-API.md).

### Investigación interna consultada para mantener rigor

Se revisaron documentos sobre topología inmanente, constitución mínima, pluralidad de preguntas, identidad por continuidad, decantación longitudinal, identidad constitutiva y superestructura, y la memoria de arquitectura topológica de Kobalt Store del repositorio privado Kobalt Research. No se incluyen sus contenidos internos ni sus rutas como dependencias de la página pública. Su aportación es conceptual y se distingue de cualquier evidencia reproducible publicada.

También se recuperó el correo enviado el 10 de diciembre de 2026 a Richard Tibbles, que presenta las motivaciones cooperativas y offline-first. No se publica el correo privado ni se afirma ningún aval de Richard o Learning Equality. Se enlazan, en cambio, las referencias públicas a [Kolibri](https://learningequality.org/kolibri/about-kolibri/) y a [offline AI issue #51](https://github.com/learningequality/kolibri-ecosystem/issues/51).

## Ejemplos explicados en la guía

### 1. Catálogo histórico → biblioteca educativa

La trayectoria de Kobalt Store 04 registra **504 registros históricos**, **1.650 imágenes WebP únicas**, **2.004 referencias**, **506 anexos** y **1.746.722 bytes**. Estos datos son de una fuente histórica, no del inventario actual. El ejemplo ilustra identidad de producto, relaciones referenciales, material exacto reutilizable, vistas de búsqueda, agrupación y catálogo continuo. **Transferencia conceptual:** biblioteca, cursos, recursos exactos y vistas de exploración. Una imagen compartida demuestra deduplicación de bytes; no demuestra que un video de aprendizaje requiera idénticos permisos o contratos.

### 2. Una continuidad, varias interfaces

El gestor de tareas registra 31 tareas ficticias y 77 anexos tras una extensión. La misma historia se consulta como Kanban, lista y progreso. **Transferencia conceptual:** agenda docente, directorio de actividades y cronología de exploraciones. Se requiere distinguir actividad de evaluación del aprendizaje.

### 3. Actualizar por anexo

Se documentó en una prueba la adquisición de un sufijo de **321 bytes** sobre un prefijo previamente reconocido de **21.473 bytes**, hasta **21.794 bytes**; ahorro binario relativo de **98,53%** en ese caso concreto, excluyendo sobrecostos de red. La propiedad requiere soporte real del transporte; un lector que descarga el archivo completo y compara prefijos **no** está realizando transferencia de sufijos.

### 4. Recursividad y cortes

Una trayectoria puede tener ámbitos interiores reconocibles. Con el corte correcto, podemos observar su organización pasada. Esa propiedad favorece ejemplos de cursos y cuadernos sin imponer que una clase y una persona pertenezcan al mismo ámbito de autoridad.

### 5. Cuatro prototipos para investigación educativa

Los laboratorios públicos exploran: transferencia interrumpible; identidad de páginas virtuales con igual texto; canales lingüísticos; y recuperación local con vectores sintéticos. **No** son integraciones de Kolibri ni pruebas de IA entrenada, ni constituyen demostración de desempeño pedagógico.

## Laboratorio Kipu de la realización v4

El HTML integra una copia del núcleo público `education-topology/runtime.js` hasta su frontera de scripts. No necesita un framework ni una CDN. Utiliza `Nucleo.abrir("education-guide-explainer-v4")` para almacén local IndexedDB y `Recursivo.conectar(Nucleo, Ambiente, store)`.

Los cuatro pasos generan una trayectoria local de ejemplo:

```text
raíz
├── biblioteca
│   ├── cursos
│   │   └── Curso/ciclo-agua
│   └── recursos
│       └── Recurso/condensacion
└── aula
    └── evidencias
        └── Evidencia/observacion-agua
```

Los botones invocan `montar`, `api.asignar`, `api.preguntar`, `consultaRuta`, `exportar` y `Nucleo.restaurar`. La revisión de `observacion-agua` conserva `posicion=0` mientras cambia el valor; la API con corte anterior recupera el valor anterior. No registra estudiantes reales, no escribe a GitHub, no requiere token ni ofrece sincronización multiusuario.

### Pruebas ejecutadas

En el motor Kipu real con almacén de memoria de prueba y adaptaciones del host JavaScript:
- Se reconoció el documento y su código pasó comprobación sintáctica.
- La ejecución de «Probar todos» produjo 8 anexos y 2.578 B.
- La restauración por Kipu reconstruyó la misma cabeza.
- La revisión añadió 436 B, preservó el prefijo exacto y mantuvo la identidad/posición de la evidencia.
- La pregunta a un corte anterior recuperó «Al principio pensé que el agua desaparecía.» mientras que la actual devolvió «Una explicación revisada.».
- «Verificar continuidad» y «Comparar cortes» devolvieron respuestas coherentes.

**Pendiente de calificación independiente:** ejecución del almacenamiento IndexedDB y comportamiento visual en navegadores reales (incluido iOS Safari), retención de datos, accesibilidad detallada y funcionamiento del arranque completamente desconectado.

## Publicación de la realización sin sustituir la historia

La topología existente se restauró con `Nucleo.restaurar`. Su celda `Realizacion/education/r` se actualizó mediante:

```js
await root.api.asignar([{
  tabla: "Realizacion",
  entidad: "education",
  dimension: "r",
  valor: JSON.stringify({emit: "cb03addace5e6daa34d8e040ff769d78ba38dee7cf6f5e49c96ccaeeb55fa886"})
}], "education-v4-cb03addace5e6daa34d8e04");
```

El HTML se publicó previamente en `education-topology/materiales/<sha256>`. Tras la asignación, `root.exportar()` produjo 781 bytes con 4 anexos. Se verificó que los **597 bytes anteriores son un prefijo exacto**, que `Realizacion/education` conserva posición 0, que el `EMIT` apunta al nuevo hash y que el nuevo binario se restaura y reconoce.

Cortes anteriores:
- `count=1, size=224`;
- `count=2, size=411`;
- `count=3, size=597`;
- **`count=4, size=781`**.

El archivo portador `topologia.k5b.b64` cambió físicamente en GitHub al publicar los bytes extendidos. La extensión de Kipu sí conserva el prefijo lógico y binario. GitHub no es por ello una autoridad nativa Kipu ni un transporte incremental de sufijos.

## Notas de mantenimiento

1. Reutilizar la identidad `education`, no crear una nueva realización por cada mejora de HTML.
2. Publicar cada HTML bajo su SHA‑256 exacto antes de cambiar la topología.
3. Validar que el prefijo anterior sigue intacto y que se conserva la cadena de cortes.
4. No incluir credenciales, datos de estudiantes ni operaciones de admisión remota en el material público.
5. Separar materiales compartidos de historias de aprendizaje y proteger los ámbitos privados con autorización adecuada antes de un uso real.
6. Mantener ejemplos de origen, evidencia, contrato y límites visibles en la guía: una metáfora útil no basta como prueba de funcionamiento.
