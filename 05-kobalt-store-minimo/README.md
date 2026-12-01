# 05 · Kobalt Store mínimo — nueva génesis

Se constituye desde el ZIP original verificado, no desde la proyección anterior. No sustituye 04-kobalt-store/trayectoria.k5b ni sus UI, posiciones o solicitudes. Reutiliza el runtime real y las imágenes del 04. Identidad de esta historia es distinta aunque se verifique el mismo orden de origen. Precio y categoría declarados pero sin valor, SKU ausente sin asignación. No bandera, no cero ficticio. El contrato de admisión/autoridad debe restringir la asignación por esquema, campo, identidad existente y permiso antes de uso de escritura.

### Decisiones del perfil
- Entidad W-id conserva procedencia Woo sin duplicar wooId. Padre externo positivo y tipo origen conservados para distinguir 14 padres históricos; no se crea estructura padre-variante. Posición estable local primaria.
- Descripciones en árboles de fragmentos de texto UTF-8 de máximo 4096 bytes; un único vector por significado y orden inherente a lista. No tabla de fragmentos ni campo de orden adicional. Atributos como árbol etiquetado, sin contenedor vacío artificial. Stock histórico conserva cantidad real, incluido cero. Otros metadatos Woo de stock (manage_stock, stock_status, backorders, in_stock) no se constituyen como disponibilidad comercial: quedan en el ZIP original. No afirmar que sean matemáticamente redundantes; son datos de procedencia fuera del alcance elegido. Descripción corta y larga pueden tener significado independiente, se preservan.
- Imagen: identidad = hash; bytes como metadato de longitud esperado, no deducible del hash antes de adquisición, necesario para verificación y para constituir la entidad con esta API. Ruta y MIME se derivan de perfil WebP. No duplicar recursos. ProductoImagen conserva dos referencias; el orden se deriva de sus posiciones filtradas por producto. El nombre técnico determinista sigue siendo necesario por API actual; no se añade otra dimensión. No se admite reordenación implícita; nueva política de orden deberá constituirse explícitamente si se necesita.
- Fuente fija, no importador de actualización universal. Si coincide identidad con contenido divergente, abortar. Valores posteriores de edición comercial no deben reimportarse ciegamente. Nueva fuente con campos de precio/categoría requiere mapeo explícito. No inferir ausencias del valor cero. El ZIP se conserva como evidencia de origen, no se añade dentro de trayectoria.

### Regla para futuros importadores
**No transportar la estructura JSON a Kipu por reflejo.** Auditar cada campo: hecho nuevo, identidad inherente, derivación, ausencia o procedencia. Probar los dominios de vectores, no solo contar filas. Revisar que ninguna representación convencional invente datos. [Doctrina ausencia y residuo mínimo](../04-kobalt-store/2026-11-30_Kipu_Ausencia_y_Residuo_Minimo.html).

### Reproducción
Workflow .github/workflows/kobalt-minimo.yml adquiere ZIP con hash fijado, comprueba todas las fotos ya publicadas, ejecuta API real con Node 22, restaura y verifica datos contra fuente, prueba ausencia y cero, reimportación y prefijo. Publica únicamente nueva trayectoria y RESULTADOS.json si todo pasa. No modifica la historia anterior. UI y autoridad del 04 siguen asociadas al legado; requieren adaptación independiente antes de seleccionar el nuevo perfil.

### Importador incremental de precios y categorías

[Interfaz local](importar-precios.html) · [Protocolo y CLI](IMPORTAR-PRECIOS-CATEGORIAS.md). Reconoce coincidencias, valida precios y jerarquía, planifica y constituye candidata local con prefijo intacto. No publica sin autoridad. La fuente y candidata se persisten en IndexedDB separada; sin Service Worker no garantiza arranque frío offline.

### Catálogo comercial 05

[Abrir tienda con precios y ofertas](tienda.html). Lee exclusivamente la trayectoria 05 desde IndexedDB, reconoce el corte con el runtime real y reutiliza por hash el almacén de fotos del 04. Precio efectivo, descuentos, rangos, filtros y agrupación son proyecciones de lectura. No hay escritura comercial. Sin Service Worker, offline requiere que el HTML y scripts estén disponibles; las fotos no adquiridas no se inventan.
