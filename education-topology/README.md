# Kobalt Education · Topología Kipu · v3

**URL pública (cargador por trayectoria):** https://jricardoduran.github.io/kipu-lab/education-topology/  
**URL del dominio Kobalt:** https://kobaltsoftware.co/education/  
**Fecha:** 2026-12-11.

## Principio

Este proyecto demuestra que una interfaz HTML puede ser **una realización** resuelta desde una trayectoria topológica. La identidad de la realización `education` está en su posición constitutiva y no en el hash ni en el contenido de una versión HTML particular. Una nueva versión se constituye mediante una nueva asignación de la misma dimensión; el anexo no borra el prefijo.

El proyecto no actualiza el archivo `education-local/index.html` que sirvió como punto de partida. La interfaz nueva vive como material identificado por contenido y se resuelve desde la topología. La antigua implementación local continúa disponible de manera independiente.

## Árbol publicado

```text
education-topology/
├── index.html            # cargador: reconoce la topología y muestra la realización
├── runtime.js            # núcleo + ambiente + recursividad + topología posicional
├── topologia.k5b.b64     # continuidad binaria nativa, en base64 para transporte
└── materiales/
    ├── b1850c2c99a7b73a7d8036a53a37a165295586160801748ccdc55279e518f7ae
    ├── 6337a9ce97d948f8326418045d581415f618633d07b1533af70107ec2a5c19b4
    └── a0ece31a6c68fd308c12bb34fe5063b2e7d3bac323305ece98325761f6cd9bd5
```

La raíz `Raiz/entrada/r` contiene una pregunta posicional dirigida a `Realizacion/education/r`. Esta última devuelve un descriptor `{"emit":"<SHA-256>"}`, y el cargador adquiere `materiales/<SHA-256>`, lo verifica y lo presenta. El cargador no ejecuta material si el hash no coincide.

### Cambiar solamente el HTML usando API Kipu

1. Preparar un HTML UTF‑8 autocontenido, sin secretos.
2. Calcular SHA‑256 de los bytes exactos: `crypto.subtle.digest('SHA-256', new TextEncoder().encode(html))`.
3. Restaurar `topologia.k5b.b64` con `Nucleo.restaurar(store, bytes, Ambiente.usar(Nucleo))`, conectar `Recursivo.conectar(Nucleo, Ambiente, store)`.
4. Confirmar que `Raiz/entrada/r` resuelve `Realizacion/education/r`.
5. Constituir la nueva realización sin alterar el identificador ni la posición:
   ```js
   await root.api.asignar([{
     tabla: "Realizacion",
     entidad: "education",
     dimension: "r",
     valor: JSON.stringify({ emit: sha256DelNuevoHTML })
   }], "education-html-" + sha256DelNuevoHTML.slice(0, 18));
   ```
6. Exportar `root.exportar()` y verificar byte por byte que el archivo anterior sea prefijo exacto.
7. Publicar `materiales/<sha256>` y **después** la nueva `topologia.k5b.b64`; conservar las versiones anteriores. El transporte GitHub crea archivos y actualiza el archivo portador, pero **no** convierte GitHub en autoridad nativa Kipu.
8. Releer y restaurar la trayectoria publicada, resolver la raíz y verificar el hash del material.

**Importante:** el README explica el protocolo aplicado a la v3, pero no reemplaza verificaciones de concurrencia, admisión o integridad necesarias para escritura remota multiusuario.

## Historial real de topología

| Corte | Anexos | Tamaño binario | cutHash |
| --- | ---: | ---: | --- |
| v2, antes | 1 | 224 B | `2b8646cc47dc61d81206d2fe53fc084d7df052763dcc71a835469ee3cbc661b5` |
| v3, después | 2 | 411 B | `815755406fc8b28f82bbeb383bada0956fe06f64f824df2aa8348fe4e2b76fb2` |
| v3.1, compatibilidad iframe | 3 | 597 B | `96e37ce2e1794cd592118ad4341cd5a40b31aca4d99958c2855e04feb4b73378` |

Los prefijos de 224 B y 411 B se conservaron, la identidad `Realizacion/education` conserva `posicion = 0` y los cortes son reconstruibles por restauración. Material v3: `6337a9ce97d948f8326418045d581415f618633d07b1533af70107ec2a5c19b4`. Realización vigente v3.1: `a0ece31a6c68fd308c12bb34fe5063b2e7d3bac323305ece98325761f6cd9bd5`.

## Laboratorios

La realización v3 mantiene los componentes originales de Education: guía nativa, perfiles locales ficticios, observaciones, cortes, inspector de preguntas, extracción de hijas, exportación K5B y pruebas internas.

El nuevo **atlas educativo** presenta una transposición explícita desde comercio (catálogo → colección → producto) a educación (biblioteca → curso → recurso), evitando confundir esquemas comerciales con ontologías pedagógicas. La topología y las preguntas permanecen como mecanismo; la elección de relaciones y significado cambia.

El botón **«Probar todos»** construye usando la API real de Kipu e IndexedDB estas estructuras:

```text
raíz local personal
├── edu-biblioteca
│   ├── cursos              (Curso / ciclo-agua)
│   └── recursos            (Recurso / experimento-agua)
└── edu-aula
    └── evidencias          (Evidencia / intento-agua)
```

No son datos reales de alumnos. La demostración añade asignaciones a trayectorias hijas y permite revisar el campo `observacion` de la misma entidad `intento-agua`, conservando identidad y cortes históricos.

`Probar todos` es idempotente respecto a los identificadores fijos de inicialización; las revisiones tienen una intención nueva. La interfaz muestra número de anexos, bytes, cantidad de entidades constituidas y etapas del ejercicio. Un botón independiente reconstruye y verifica la continuidad. Las vistas no son equivalentes a evidencia de aprendizaje o dominio académico.

## Comprobaciones realizadas antes de la publicación

- Sintaxis de los tres bloques JavaScript del material v3.
- Validación estructural de la topología con Kipu, resolución del descriptor `EMIT` y coincidencia del SHA‑256 del HTML.
- Prefijo anterior de 224 B intacto, nuevo anexo, restauración de la nueva cabeza y posición de realización conservada.
- Prueba directa del nuevo laboratorio con el motor real Kipu y almacén de memoria de prueba: creación de biblioteca, cursos, recursos y evidencias; botón «Probar todos» produjo 8 anexos y 2668 B; botón «Verificar continuidad» reconstruyó el corte; revisión produjo 9 anexos y 3105 B; corte anterior devolvió el valor previo, el posterior el revisado, identidad `intento-agua` y posición 0 iguales.
- El HTML nuevo fue reconocido por la URL de `kobaltsoftware.co/education/`. El despliegue GitHub Pages de `education-topology/index.html` terminó en estado success y la nueva URL respondió HTTP 200.
- Estas comprobaciones **no sustituyen** una certificación de la ejecución completa en un navegador real con IndexedDB y Service Worker: se debe comprobar el funcionamiento en distintos navegadores, especialmente iOS Safari y Chrome.

## Invariantes y límites

- Solo se ejecuta HTML reconocido por hash; hash de material no autoriza al lector ni constituye una identidad del solicitante.
- La copia local del cargador debe ser prefijo de la remota para aceptar avances, y se conserva una copia conocida cuando no existe conexión. IndexedDB depende del navegador y el origen.
- El contenido HTML público debe tratarse como **código ejecutable confiable**, incluso cuando su hash coincida con la trayectoria: el hash prueba identidad de bytes, no que su autor o su comportamiento sean seguros.
- No se piden tokens GitHub ni claves en el laboratorio educativo.
- El historial local y los materiales compartidos son continuidades **distintas**. No hay escritura de datos personales a una autoridad remota, ni sincronización multiusuario desplegada.
- Una representación topológica y una UI no constituyen por sí solas evaluación pedagógica ni prueba de resultados educativos.

## Estado de la publicación

El material v3.1 corrigió además el acceso de la función de verificación de la guía usando `document.baseURI`, de forma que funcione cuando la realización está en un `iframe srcdoc` con `<base href>`. Ese ajuste también se constituyó como un nuevo anexo, sin reemplazar el anterior.

La entrada `education-topology/index.html` es independiente de `education-local/index.html`. Esta separación permite avanzar la realización por topología sin reemplazar cada vez todo el árbol de archivos.
