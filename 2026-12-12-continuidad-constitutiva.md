# La trayectoria como constitución del diferencial
12 diciembre 2026 — nota conceptual de Kipu.

## Principio
No se parte de una materialización optimizada para intentar descubrir qué cambió. Se conserva la trayectoria constitutiva completa dentro de su ámbito y hasta su corte reconocido. Cada registro nuevo admitido constituye por sí mismo una diferencia longitudinal de esa trayectoria: es la información nueva que se incorpora, aunque semánticamente sea una asignación completa, un recurso, una eliminación o un cambio de referencia. No se exige que sea un parche de tamaño mínimo ni que cambie necesariamente una proyección visible.

Si T_n=(r_1,...,r_n), entonces T_(n+1)=T_n || r_(n+1). Para m>=n, si existe continuidad reconocida, el diferencial constitutivo es U=(r_(n+1),...,r_m), y T_m=T_n || U. La existencia del sufijo proviene de la construcción de la trayectoria, no de un algoritmo posterior que compara dos estados optimizados. Se necesita reconocer identidad, corte, orden, dependencias y extensión legítima. La diferencia de hash por sí sola no prueba prefijo.

## Topología y longitudinalidad: una misma propiedad en ámbitos distintos
Un conjunto de trayectorias puede organizarse mediante una trayectoria topológica cuyos registros admitidos constituyen referencias, altas, cambios de corte, bajas o relaciones. La topología no debe reducirse a una tabla mutable de hashes: esa tabla puede ser una proyección local de la trayectoria topológica. Por ello la adquisición topológica (qué recursos y cortes cambiaron) y la longitudinal (qué registros faltan dentro de una continuidad) aplican el mismo principio de extensión a ámbitos diferentes. Una notificación de hash es una señal de descubrimiento; el material reconocido de la trayectoria fundamenta la reconstrucción.

Ejemplo: T_top registra referencias (identidad de artículo, corte reconocido, localización y dependencias). T_artículo conserva las transformaciones de cada artículo desde su génesis. Si se extiende T_top, el dispositivo reconoce primero su sufijo, deriva localmente qué referencias cambiaron y solicita los sufijos de las trayectorias pertinentes. La operación puede repetirse recursivamente para imágenes, secciones y colecciones. Una baja topológica no implica borrar automáticamente todos los materiales históricos. La adquisición selectiva no autoriza afirmar completitud global: un ámbito completo requiere el prefijo y las dependencias correspondientes a su corte. La publicación de referencias no garantiza por sí sola disponibilidad ni atomicidad entre autoridades.

## Optimización derivada
La trayectoria es la información que se conserva íntegramente; el estado actual, índice, catálogo, exportación o caché son interpretaciones materializadas. Si S_n=F(T_n), una actualización optimizada G debe satisfacer G(S_n,U)=F(T_n||U) cuando exista información suficiente en S_n y el intérprete sea compatible. Si no, conservar auxiliares derivados o reconstruir desde la trayectoria. No se requiere persistir dos copias completas del estado actual: se conserva la génesis y las transformaciones necesarias, más materializaciones opcionales. La historia puede comprimirse sin pérdida, pero una compactación que elimine registros o dependencias restringe los cortes reconstruibles. Si se exige adquisición por sufijo físico, los bloques comprimidos cerrados deben conservarse inmutables o disponer de un mapa y contrato de adquisición equivalente.

## Wikipedia como catálogo
Cada publicación puede tratarse como una entidad estable, análoga a un producto de Kobalt Store. La colección conserva el contenido inicial y las transformaciones desde que se constituye la trayectoria; no implica disponer de todas las revisiones anteriores de Wikipedia. Puede incorporar estados completos o modificaciones más pequeñas en cada registro, según contrato. La versión vigente, el buscador y un ZIM exportado son derivados; una exportación semánticamente equivalente no garantiza identidad de bytes. Conservar historia consume almacenamiento y requiere políticas de privacidad, licencias y eliminación; medir el costo frente al beneficio de adquisición y reconstrucción.

Si se parte de snapshots ZIM ajenos, aún se debe identificar qué cambió para constituir las nuevas continuaciones. Si la fuente publica continuaciones nativas, esa comparación posterior deja de ser necesaria en ese ámbito. Los deltas binarios tradicionales no son imposibles ni inferiores por definición; son un problema distinto. La hipótesis Kipu es que la propiedad incremental emerge de conservar la estructura constitutiva. No se atribuye a Kiwix una causa no demostrada ni se afirma superioridad sin comparar datos reales.

## Evidencia y próxima prueba
Kipu Síntesis 1.0.0 reconoce cortes count,size,cutHash y consultas históricas. Range Lab documenta reconstrucción por sufijo en dos experimentos; no demuestra un protocolo universal ni que la topología de Wikipedia ya esté implementada. Referencias:
- https://github.com/jricardoduran/kipu-lab/tree/main/01-sintesis-recursiva
- https://github.com/jricardoduran/kipu-lab/blob/main/2026-11-29_Kipu_Range_Lab.md
- https://github.com/jricardoduran/kipu-lab/tree/main/2026-12-11-k5z-compression

Probar una topología que sea ella misma trayectoria, varias continuidades de artículos, actualizaciones de referencias y eliminación, adquisición por sufijo y por dependencias, cortes anteriores, derivación local y exportación. Medir bytes incluidos metadatos, costo del histórico, CPU/RAM, interrupciones y equivalencia de reconstrucción. Esta nota no modifica el protocolo ni el kernel.
