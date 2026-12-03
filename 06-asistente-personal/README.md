# 06 — Asistente personal 0.1.0
Experimento público, exclusivamente ficticio. Una trayectoria K5B autocontenida en su geometría, no un JSONL ni un motor nuevo. `index.html` explica la propuesta; `asistente.html` lee el binario reconocido. `generador.cjs` usa los siete módulos de Síntesis 1.0.0 de ../01-sintesis-recursiva. El generador no se ejecuta en la UI. `RESULTADOS.md` registra pruebas reales.

## Contrato de esta probeta
Importes enteros en centavos COP; fechas civiles YYYYMMDD. Tabla raíz Organización (etiqueta de acceso y destino: posición de tabla raíz reconocida), Obligación (nombre, tipo), Costo (nombre, importe previsto, fecha). Nombres locales requeridos por el perfil, primera aparición asigna posición. Las geometrías interiores `obligacion-i` se relacionan por convención con la identidad i de Obligación; dentro se encuentran Observacion (fecha, saldo, cupo cuando existe) y Vencimiento (fecha, cuota). Geometría `vencimiento-j` dentro de la anterior, si existe, contiene Realizacion (fecha, importe). No es una tabla abierta nativamente en una celda: Síntesis admite geometrías interiores nombradas. No almacenamos referencia al padre duplicada. Cuota es un árbol terminal tipado por convención: ["importe",centavos] o ["porcentaje",posición de Observacion,puntos básicos]; se toma saldo de esa observación, redondeo mitad hacia arriba. No se almacena resultado derivable. No hay aplicación de porcentaje del saldo vigente implícito. No almacenar null ni inventar cupo cero. No es contrato de admisión de producción: validación semántica adicional, referencias nativas a celdas, evidencia real y escrituras de UI quedan pendientes. 

## API y reproducción
Node 22, checkout del repositorio: `node 06-asistente-personal/generador.cjs` verifica invariantes y compara el binario publicado. `--escribir` solo para regenerar una copia experimental; nunca para reemplazar una trayectoria personal vigente. UI adquiere por commit Git, reconoce candidato, verifica prefijo, persiste y relee IndexedDB antes de sintetizar; persiste y relee proyección por cutHash. No promete arranque frío offline ni adquisición por rango. Si Pages es la fuente inicial se identifica como tal. 

```js
const store=Nucleo.memoria();
await Nucleo.restaurar(store,bytes,Ambiente.usar(Nucleo));
const root=Recursivo.conectar(Nucleo,Ambiente,store);
const org=await root.api.preguntar({op:'filas',tabla:'Organizacion'});
const vencimientos=await root.consultaRuta({geometrias:['obligacion-0'],pregunta:{op:'filas',tabla:'Vencimiento'}});
```
El corte Kipu es distinto del commit Git. Consultar no escribe. Dos anexos, primera constitución y extensión, no hay datos privados. Las pruebas de navegador, IndexedDB físico y ejecución Node nativa están pendientes; el binario se generó y verificó ejecutando módulos reales en un entorno JS aislado (ver RESULTADOS). No se ha constituido trayectoria privada real.
