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
