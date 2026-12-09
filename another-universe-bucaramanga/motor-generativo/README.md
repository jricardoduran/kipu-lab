# Motor generativo — operación y recuperación

**Estado de la primera prueba:** sector 2_2, 114 IDs, 64 alturas de Google Open Buildings 2.5D 2023, 0 fachadas Mapillary. No se han validado visualmente las alturas sobre el terreno.

## Principio

El generador no forma parte del ciclo del juego. Las identidades son sector + edificio + fachada + fuente + fecha/modelo. Las tareas se identifican por hash de sus entradas y versión de método. El registro persistente es generacion-v1/trayectorias/<sector>/<id>.json. Un éxito con la misma identidad se reutiliza; un error conserva su registro y se puede reintentar después de 5 minutos. El resultado visible es una proyección derivada e inmutable en proyecciones/<sector>/<hash>.json. El puntero sectores/<sector>.json y el estado son índices materializados, reemplazables. Un solo escritor de GitHub Actions evita conflictos dentro de esa vía; no ejecutar a la vez desde Colab y Actions sobre la misma rama.

## Opción recomendada: GitHub Actions

https://github.com/jricardoduran/kipu-lab/actions/workflows/another-universe-generator.yml

Run workflow → sectors = next:3 (tres sectores pendientes) o 2_2 (sector concreto). max_vision = 0 por defecto (no consultas de visión). survey = initial; cambiarlo únicamente para una campaña de actualización. No se usa la fecha de publicación como fecha de observación. El trabajador guarda un commit y empuja cada tarea terminada, antes de continuar. La pérdida abrupta antes del checkpoint puede obligar a repetir una tarea; no es garantía de exactamente una llamada al proveedor.

Para habilitar fotografías, registrar aplicación propia en https://www.mapillary.com/dashboard/developers y añadir MAPILLARY_TOKEN en Settings → Secrets and variables → Actions. Para análisis visual, OPENAI_API_KEY como secreto del repositorio. El consumo de API es independiente de ChatGPT Plus. No guardar claves en código, JSON, HTML ni notas públicas. La visión se habilita exclusivamente con max_vision >0; elegir primero 5. El modelo por defecto es gpt-4o-mini, configurable por VISION_MODEL en el entorno local. No hay un cron programado ni gasto recurrente habilitado por defecto. El adaptador Mapillary requiere comprobar que el token tenga acceso a miniaturas; algunas aplicaciones nuevas podrían no devolverlas. No usar tokens de terceros. Registrar atribución y licencia CC BY-SA 4.0 por foto.

## Python local / Colab

Python 3.12 y Node 22 recomendados. Trabajar desde un clon, ejecutar:
```bash
git clone https://github.com/jricardoduran/kipu-lab.git
cd kipu-lab
python -m pip install -r another-universe-bucaramanga/motor-generativo/requirements.txt
python another-universe-bucaramanga/motor-generativo/worker.py --next 3 --max-vision 0
```
Para continuar, conservar el árbol de trabajo o guardar generacion-v1 en almacenamiento persistente; en un nuevo clon, recuperar los commits publicados. En Colab, el directorio /content es efímero; montar Drive para persistencia o hacer checkpoints remotos con credenciales Git configuradas fuera del código. Para guardar por tarea en GitHub, usar --git-checkpoint solo con un clon autenticado, rama main, permisos de escritura y ningún otro escritor. Si se ejecuta sin esa bandera, la persistencia es local; después se puede publicar con Git manualmente. No se ha probado el notebook de Colab ni el servidor GoDaddy.

## PHP / GoDaddy

El frontend y el control del trabajo pueden ser PHP/cPanel cron. El adaptador satelital utiliza GDAL/rasterio, reproyección y geometría Shapely; por simplicidad no reimplementar el procesamiento GeoTIFF en PHP. Si GoDaddy permite Python, Node y binarios, el trabajador puede ejecutarse fuera del webroot con cron. Si no, alojar solo el panel/proyecciones en GoDaddy y usar un trabajador externo. No se ha modificado el servidor GoDaddy ni una API de trayectorias de Kobalt; el backend persistente actual es el repositorio Git.

## Alcance y cobertura

- Catálogo de geometrías: 9 sectores piloto de arquitectura-v1, 824 IDs Overture y 887 fragmentos.
- El generador todavía no constituye automáticamente la huella base de sectores fuera del catálogo.
- Google 2.5D se lee por ventana desde el bucket público, verifica nombres de bandas, usa presencia >=0.65, cobertura >=0.45 y mínimo de píxeles; esos umbrales son heurísticos, no validación topográfica.
- Mapillary: consulta limitada a sector y margen, descarta panorámicas, exige cámara orientada a una fachada, comprueba línea de visión aproximada y usa análisis visual con abstención. Asociación/confianza no calibradas. El análisis visual no se ha ejecutado con fotografías reales todavía. Las campañas con paginación incompleta se señalan.
- No hay prueba de cobertura completa: una altura no equivale a una reconstrucción de fachada. La ausencia de evidencia no es ausencia de edificio. Las alturas de fragmentos que cruzan sectores pueden diferir; se requiere reconciliación global.
- Google CC BY 4.0 u ODbL 1.0; se usa ODbL para la capa vectorial combinada con Overture. Mapillary observaciones separadas, atribución y licencia conservadas. Ver https://sites.research.google/gr/open-buildings/temporal/ y https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data.
- Edición 09 descarga una cabecera sectorial y la proyección por hash cuando se acerca a 70 m de un sector con arquitectura base; no descarga imágenes o el historial. Usa la caché si no hay red. No implementa todavía sincronización en caliente de un sector ya visitado; recargar o salir/reentrar.
- La precisión de la geometría de techos, ventanas y apariencia artística continúa siendo aproximada.


## Escenas urbanas completas (edición 11)

El trabajador `street_scene.py` interpreta cada fotografía completa con Gemini 3.5 Flash-Lite. Observa las unidades comerciales de izquierda a derecha, intervalos horizontales normalizados, materiales, paletas, vitrinas, toldos, ventanas y motivos de exposición. Los registros de etapa `street-scene` permanecen en `generacion-v1/trayectorias/<sector>/`. La identidad combina la foto, su hash, el modelo, el prompt y la versión. Cada proyección conserva el sector, la revisión satelital, las fotografías con atribución, las unidades y las asociaciones candidatas. Las proyecciones son inmutables; la cabecera por sector referencia la revisión vigente. No se sobrescriben los registros anteriores al ampliar una muestra. El proceso recompone todas las observaciones elegibles ya guardadas y llama a Gemini solo para las fotos nuevas solicitadas, hasta el presupuesto configurado. No hay ejecución periódica ni consultas automáticas de pago habilitadas.

Piloto 2_2: fotos 02, 04 y 06, 15 unidades descritas, seis asociaciones geométricas candidatas, 13097 bytes de proyección. Las unidades no ubicadas se conservan en la elevación artística. Los rayos emplean tres supuestos de apertura (65°, 80°, 95°); no constituyen una calibración fotogramétrica. Algunas fotos tienen intervalos imprecisos y las distintas fotos pueden asociar un mismo comercio a aristas diferentes. Por ello solo se aplica experimentalmente la escena seleccionada, sin consolidar las asociaciones como verdad de terreno. Las alturas de Google permanecen intactas. Los motivos de escaparate se generan por código, no son una copia pixel a pixel de la fotografía ni una reconstrucción certificada. Las fotos son de kaart_2, Mapillary, CC BY-SA 4.0, 28/01/2022.

Ejecutar desde GitHub Actions: `another-universe-scenes.yml`, seleccionar sector y números de fotos. Presupuesto 0 reproduce los eventos existentes sin llamar a Gemini. La muestra fotográfica y geometría base deben existir para ese sector. El navegador de la edición 11 solicita la proyección de 2_2 al acercarse o al abrir el inspector; para expansión hay que publicar las muestras y ampliar el índice de sectores del navegador. Las imágenes se cargan únicamente al abrir el panel. `street-art.js` contiene el compilador de arte reutilizable (integrado en el HTML). La edición 11 no modifica los datos de producción.

Juego: https://jricardoduran.github.io/kipu-lab/another-universe-bucaramanga/street-city.html?v=11


## Edición 12 — Teusacá, Carrera 27 / Calle 48

Cruce vial local (1626,920), sector 8_4; no se ha confirmado la entrada ni la huella exacta del edificio Teusacá. Radio de consulta de fotos 175 m, nueve sectores 7..9 × 3..5. 768 fragmentos base; seis sectores con alturas Google 2.5D, 182 IDs sectoriales aceptados por la fusión. Lote real: 1.312 fotos elegibles Mapillary, 20 vistas seleccionadas, 20 llamadas Gemini 3.5 Flash-Lite (16 respuestas válidas, cuatro HTTP 503), 33 unidades observadas, cuatro fachadas candidatas en primera constitución. Las fotos son de enero 2022. La identidad de un comercio y la correspondencia espacial no están verificadas. El flujo adicional de calibración reutiliza observaciones existentes, sin nuevas llamadas a Gemini.

`teusaca12.py` guarda eventos de encuesta, evidencia fotográfica y análisis por sector. `generacion-v1/teusaca-v1/proyecciones/<sector>/<hash>.json` es una constitución inmutable; `sectores/<sector>.json` apunta a la revisión. `estado.json` es una proyección del progreso. Se prioriza evidencia reciente, no se asignan unidades ambiguas. `teusaca-city.html` adquiere las composiciones por sector cercano, con independencia del inspector. Los planos de fachada contienen rectángulos normalizados, colores, tipos y repeticiones de componentes; se convierten en texturas pixel art generadas, no fotografías pegadas. El número de mallas compuestas presentes en GPU se expone en el HUD y `__au07.state.stats.composedMeshes`. El interruptor Arte compara el mundo con y sin composiciones. El inspector de imágenes no es requisito de render. La geometría, arte e identidad urbana continúan siendo experimentales. Pruebas de sintaxis completadas; prueba de navegador definida en `another-universe-12-test.yml`, pendiente de confirmar resultado. El despliegue público no estaba confirmado al registrar estas métricas.

Juego: https://jricardoduran.github.io/kipu-lab/another-universe-bucaramanga/teusaca-city.html?v=12
