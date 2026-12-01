# Importador incremental de precios y categorías (perfil 05)

Entrada: exportación Woo con site_url, store.currency, store.price_decimals, count, items[].woo_id, product_type, prices.{regular_price,sale_price,price,is_on_sale}, categories[].{id,name,parent_id}. No consume costos, impuestos, plugins, imágenes ni descripciones. El archivo de esquema describe 2540 registros, no valores reales. Este adaptador no importa productos desconocidos ni modifica sus identidades. Solo procesa productos existentes simples y variantes, omite padres históricos. No infiere categorías heredadas de un padre. Ancestros se buscan en toda la exportación; ausentes, ciclos y definiciones contradictorias bloquean. Categorías por W-id en su propia tabla, referencias por posición, sin WooID adicional. 

Precio normal usa Producto.precio (natural). Precio rebajado usa arbol [natural] si activo y coherente con prices.price/is_on_sale; una celda nunca asignada permanece ausente. [] solo representa retirada de una rebaja previamente constituida, no un default. La semántica no es desconstitución física: historial conserva ambas manifestaciones; la proyección de rebaja es ausente. Precio normal null sobre valor existente bloquea, pues Kipu no borra naturales con null. No inventar cero ni bandera. La lista categorias es conjunto de posiciones ordenadas; [] explícito si se retiran relaciones. Padre: árbol [posición] o ausencia inicial; [] para pasar a raíz; validar existencia/ciclo en adaptador, no referencia tipada nativa (el núcleo no tiene referencia opcional con borrado). El vector categoria texto legado declarado pero vacío no se usa. Precios en COP enteros, sin escalado; confirmar semántica monetaria del exportador real. Si sale configurada pero inactiva contradice regla, precio efectivo difiere o hay rango en vendible, bloquear plan. No inferir política de plugins. No importar taxes ni costo. 

Uso desde raíz de 05: 

```sh
node importar-precios.cjs exportacion.json
node importar-precios.cjs exportacion.json trayectoria.k5b candidata.k5b
node prueba-precios-categorias.cjs
```

Primero genera plan sin escribir. Segundo genera archivo nuevo local solo si no hay inconsistencias, prefijo exacto y reimportación sin efectos; no sustituye base ni publica GitHub. Se constituyen declaraciones estrictamente necesarias y efectos mediante API real en copia aislada. La autoridad futura debe repetir validación contra corte vigente y admitir solicitud, no confiar en plan de cliente; sin URL de autoridad ni datos fuente reales no se publica. El plan actual bloquea por errores de datos, no pretende resolver todo Woo. No se importan las 2540 filas como nuevas entidades; solo intersección con catálogo 05. 
