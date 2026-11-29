# Kipu Range Lab — 2026-11-29

## Resultado observado (no garantía contractual de GitHub)

Dos ejecuciones reales de GitHub Actions sobre el repositorio público kipu-lab:
- https://github.com/jricardoduran/kipu-lab/actions/runs/46276034158
- https://github.com/jricardoduran/kipu-lab/actions/runs/46276146255
- Workflow reproducible: https://github.com/jricardoduran/kipu-lab/blob/e2760316254730fa5703a87b6f1fc65daab5cba4/.github/workflows/kipu-range-lab.yml

Blob de referencia: ebe19fdebdabe40dbac2095f0caf03b64b0bc564 (1746722 bytes), trayectoria Kobalt Store, commit 097dd37f58b74dc5f4fdac6dfb3b3eea8bedfea2. Intervalo bytes=1024-1151: 128 bytes comprobados contra el material original. También se probó bytes=1746594- (128 bytes finales), bytes=-128 y bytes=1746722- (fuera del archivo).

| Ruta | Intervalo explícito | Desde offset hasta final | Últimos 128 sin offset |
|---|---|---|---|
| raw.githubusercontent.com (commit y main) | 206 exacto en ambas rondas | 206 exacto | 501 |
| github.com/raw (redirección) | 206 exacto en ambas rondas | 206 exacto | 501 |
| GitHub Pages | 206 exacto en ambas rondas | 206 exacto | 206 exacto |
| API Git Blobs pública, Accept: application/vnd.github.raw+json | 206 exacto en ambas rondas | 206 exacto | 206 exacto |
| API Contents pública, mismo Accept | 206 exacto en ambas rondas | 206 exacto | 206 exacto |
| API Git Blobs autenticada con GITHUB_TOKEN | 200 completo | no probado | no probado |
| API Contents autenticada con GITHUB_TOKEN | 200 completo | no probado | no probado |
| jsDelivr | 206 primera ronda, 200 segunda | 200 completo | 200 completo |

Raw, Pages y API públicas comprobadas devolvieron 416 para el rango fuera del archivo. La API pública de blobs por OID es especialmente atractiva: la versión es inmutable, no depende de que Pages esté actualizado.

## Reconstrucción efectiva

Se adquirió un prefijo histórico completo como preparación del experimento, y luego solamente el sufijo del blob nuevo mediante Range: bytes=N-. Se verificaron hash Git y SHA-256 de la concatenación contra valores esperados. No se descargó el binario completo nuevo para reconstruirlo.

| Trayectoria | Prefijo (B) | Sufijo recibido (B) | Final (B) |
|---|---:|---:|---:|
| Gestor de tareas | 21473 | 321 | 21794 |
| Kobalt Store | 20362 | 1726360 | 1746722 |

Gestor de tareas: 993deb24c97f9cdcc4f3fbbdb788d860e05b888e → e5d1e2da439849964ddb3d9104b651a7f663a6c1, blob final 5c2ff5c7eceb6a771c45e8f19a5fc6b7ccb43dad, SHA256 155d1368b6bc0bebfdcd611d2e12114b6ef968c9217657ea08512ed3aad5174b.
Catálogo: d562b1a9f962c3f2222b9c4f6574680d5a0772aa → 097dd37f58b74dc5f4fdac6dfb3b3eea8bedfea2, blob final indicado arriba, SHA256 d68bda391707fe9ee968f8c8cd77769219426a5500bb5fe907eff9cbd47d3e29.

## Diseño mínimo propuesto

Leer siempre de IndexedDB. Consultar OID vigente por metadatos Git (árbol / metadatos de ruta). Si coincide, no adquirir material. Si cambia, solicitar GET /repos/OWNER/REPO/git/blobs/OID con Accept raw y Range: bytes=longitud_local-. Guardar candidato y releer; verificar posición, longitud, hash Git de la reconstrucción y reconocimiento Kipu. Si 200, tratar respuesta como archivo completo y comprobar prefijo, jamás anexarla sin inspección. Si 416, no concluir igualdad: comprobar OID, tamaño y divergencia. Un fallo conserva el corte reconocido. Los hashes Git no sustituyen validación semántica ni autorización. Si se requieren imágenes, se adquieren por hash, se persisten y releen antes de mostrar.

## Pendientes y límites

Pruebas HTTP desde runner, no navegador. Aunque se observó Access-Control-Allow-Origin: *, Content-Range no apareció en Access-Control-Expose-Headers para Raw/API, por lo que hay que probar lectura de encabezados en browser y verificación alternativa por OID/longitud. Límite primario de API anónima y caching requieren estrategia de polling (30 segundos = 120 consultas/hora; no asumir sostenible). El mecanismo no se ha incorporado todavía a KipuSource ni se ha probado con repositorio privado. No se probó escritura parcial: Git blobs son inmutables y las APIs ordinarias crean nuevos blobs; investigar Git pack delta/append lógico con autoridad, no confundir con HTTP PUT parcial. No se alteraron trayectorias ni imágenes; solo workflow y documentación.

## Regla de investigación

No convertir ausencia de documentación en evidencia de imposibilidad. Explorar alternativas, ejecutar pruebas comparables, verificar bytes y repetir. Mantener el camino de recuperación por descarga completa sin confundirlo con el mecanismo incremental. El resultado de hoy es experimental, no una promesa permanente del proveedor.
