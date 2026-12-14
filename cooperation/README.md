# Iniciador universal de cooperación · 1.0.0

Instalación única en HTTPS: copiar `index.html`, `.htaccess` y `sw.js` a /cooperation/ en GoDaddy (no a cada organización). .htaccess usa Apache mod_rewrite para servir el mismo HTML a todos los alias; no intercepta archivos o directorios existentes. Si mod_rewrite no está disponible, usar /cooperation/?org=learning-equality con solo index.html. sw.js es opcional para navegación local offline tras primera adquisición; IndexedDB guarda motor, registro, topología y materiales. No registrar un worker de alcance raíz. No borrar IndexedDB.

URL propuesta: https://kobaltsoftware.co/cooperation/learning-equality/ . La carpeta raíz no enumera propuestas por defecto. Todas las propuestas registradas son material público, no confidencial; no confundir noindex con acceso restringido. No incluir evidencias privadas, credenciales, datos de destinatarios o evaluación KCP interna.

## Componentes del patrón

- Iniciador estable: interpreta prefijo /cooperation/, adquiere motor exacto desde commit fijado, verifica SHA-256 y conserva copia.
- Registro K5B: tabla Propuesta, entidad alias, dimensión r = JSON {ruta,ancla,longitud}. ruta = alias/topologia.k5b; ancla = SHA-256 del prefijo de constitución; longitud = tamaño de ese prefijo. Un alias no cambia de historia. Registro inicial anclado en motor. Cada corte verifica conservación de alias. Nuevas organizaciones son anexos, no HTML de servidor.
- Realización por organización: misma topología posicional utilizada en Education; pregunta [[],0,0,0] → descriptor {emit: SHA-256 HTML}; Realizacion/<alias>/r conserva identidad.
- Nodo sincronizador: consulta registro y trayectoria activa al iniciar, cada 30 s en página visible, al recuperar conexión, pageshow y visibilitychange. Una ejecución a la vez, cancela red al pasar offline, conserva copia válida si hay fallo. La comprobación usa .corte.json derivado, HEAD si el corte coincide, Range si existe sufijo; si no funciona, GET completo. HEAD y Range son optimizaciones, no autoridad. Actualización automática del iframe exclusivamente si cambia el hash; no location.reload. Una revisión real puede reiniciar posición de lectura.
- Material exacto: verificar SHA-256 de bytes, documento autónomo estático sin scripts o formularios, iframe sandbox; cada material se conserva por hash en GitHub. No ejecutar código de una propuesta. El navegador puede desechar cachés y limitar temporizadores. Sin garantía de acceso offline antes de adquirir.
- Transporte: GitHub Raw público; GitHub no es autoridad nativa. La versión del motor queda fijada por hash y commit; añadir organizaciones o mejorar HTML no exige cambiar GoDaddy. Cambiar el motor de arranque por una futura actualización de seguridad sí requeriría instalar una nueva versión del iniciador.

## Nueva organización

1. Preparar material externo conforme a KCP-001 y aprobar su publicación. Calcular SHA-256 exacto; guardar en cooperation/<alias>/materiales/<hash>.
2. Constituir su topología propia con API real Nucleo/Recursivo y la referencia Raiz/entrada/r = {"q":[[],1,0,0]}, Realizacion/<alias>/r = {"emit":"<hash>"}; exportar topologia.k5b, derivado topologia.k5b.corte.json. Restaurar y reconocer.
3. Restaurar el registro canónico vigente, comprobar que el alias no existe, anexar Propuesta/<alias>/r = JSON.stringify({ruta:"<alias>/topologia.k5b",ancla:sha256(binario inicial),longitud:binario.length}). Exportar y comprobar prefijo exacto, posiciones y cortes. Regenerar registro.k5b.corte.json.
4. Publicar material, topología y registro juntos en commit con CAS contra la cabeza Git esperada; comprobar lectura posterior. No recrear historias ni usar force. URL lógica disponible sin carpeta adicional en GoDaddy.

## Mejorar propuesta existente

Restaurar topología vigente, asignar Realizacion/<alias>/r a descriptor del nuevo HTML. Verificar conservación byte a byte de prefijo y corte histórico, registrar material exacto y derivado actualizado. Mantener todos los materiales anteriores. Para compatibilidad con iniciador anterior de Learning Equality, actualizar también topologia.k5b.b64 si existe. No tocar registro ni iniciador. GitHub commit y verificación de lectura. Autorizar antes de publicar; la aprobación KCP de una propuesta enviada debe vincularse al corte y contenido exactos, no solo a la URL mutable.

## Pruebas y límites

Ver registro-verification.json y universal-sync-verification.json. Pruebas nativas y de transporte simulado en ECMAScript. Falta navegador real, Apache GoDaddy, CORS/Range real y despliegue público verificados. No hay envío de correo automático. Medusa: jricardoduran/kobalt-store/afiliados/medusa/index.html (crearKipuSyncNodo). Patrón de alias: jricardoduran/kobalt-store/experimentos/iniciador-universal. Este es el perfil de propuestas estáticas, no sustituto de motor comercial. KCP-001 permanece privado.
