# API y documentación obligatoria de cada trayectoria

Cada proyecto debe tener documentación autónoma. Repetir deliberadamente la versión, dependencias, carga, consultas, contratos, extensión, publicación, invariantes, ejemplos completos, pruebas y limitaciones. No depender de conversaciones previas ni de que el lector conozca Kipu. Una referencia al protocolo común no sustituye la explicación propia. Conservar los informes históricos y añadir informes de cada extensión.

## Inicializar la API real en navegador
Cargar en orden original/k2p.js, original/k4b.js, original/k5b.js, almacen.js, nucleo.js, ambiente.js, recursivo.js. HTTPS o localhost para Web Crypto. Usar los archivos de la carpeta de la trayectoria y no ejecutar código de trayectorias no confiables.

```js
const store = Nucleo.memoria();
const bytes = new Uint8Array(await (await fetch('trayectoria.k5b')).arrayBuffer());
await Nucleo.restaurar(store, bytes, Ambiente.usar(Nucleo));
const root = Recursivo.conectar(Nucleo, Ambiente, store);
const corte = await root.head();
const tablas = await root.api.preguntar({op:'tablas'});
const binario = await root.exportar();
```
Esta adquisición ilustrativa usa el archivo servido; las UI reales fijan el commit remoto y conservan el binario reconocido en IndexedDB. Una restauración requiere destino vacío. La UI no invoca al generador. Los contratos se descubren con root.api.preguntar({op:'contratos'}). Una consulta histórica recibe corte: {count,size,cutHash}. Los nombres de campos concretos se documentan por proyecto.

## Publicación y acceso común
GitHub Pages sirve archivos estáticos; no ejecuta PHP. El adaptador github-escritura.js usa Contents API de GitHub, SHA del blob anterior y rama main. Obtiene el archivo remoto actual, compara el prefijo local reconocido, ejecuta la operación Kipu, verifica que sea extensión, actualiza con SHA esperado y relee el archivo en el commit devuelto. Si hay error/conflicto, no reintentar automáticamente. Confirmar por ID si ya se registró. La API de GitHub reemplaza físicamente el archivo completo; Kipu conserva la extensión lógica. Contents API no es un transporte de sufijos ni un servidor de autoridad Kipu. Este prototipo funciona con archivos pequeños compatibles con respuestas base64 de Contents API.

La página acceso.html almacena un token de sesión en sessionStorage, por repositorio y pestaña, no por carpeta. Mantener navegación en la misma pestaña. No persistir token indefinido en texto plano ni en URLs, IndexedDB de trayectorias, commits, código o chat. El token no está aislado de otros scripts del mismo origen (incluidos otros proyectos Pages de esa cuenta); el campo password solo oculta visualmente. Usar exclusivamente código confiable, token fine-grained restringido al repositorio kipu-lab, Contents read/write, expiración corta. El token permite modificar también código del repositorio, no únicamente trayectorias. Cerrar sesión y revocar el token cuando termine el experimento. La conexión comprueba lectura; un PUT real comprueba escritura. Para persistencia duradera segura estudiar bóveda cifrada con desbloqueo por sesión o autoridad en origen separado con backend; no están implementadas.

No todos los proyectos tienen UI de escritura. No presentar el adaptador común como autorización de contratos o como sandbox. No añadir CDN ejecutable a páginas que manejan credenciales. Registrar resultados reales, distinguir pruebas de transporte simulado de GitHub real y navegador.
