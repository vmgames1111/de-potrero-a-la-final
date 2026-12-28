# Tactix11

(Antes "Del potrero a la final".)

Juego de trivia de fútbol. Sos un pibe que arranca en el potrero y, respondiendo preguntas, llega a la final del mundo.
Primera versión: Zona 1 (el potrero), modo Local de Argentina y desafío diario. Android, iPhone y web.

## Cómo está armado (esqueleto)

El motor del juego no sabe nada de la temática. Todo el contenido vive en `www/data/`:

| Archivo | Qué define |
| --- | --- |
| `www/data/theme.json` | Zonas, cantidad de niveles, ruta de pases por tiempo, rivales, colores de camisetas, tiempo por pregunta, pausa tras la animación, frecuencia de intersticiales |
| `www/data/questions/general.es.json` | Preguntas generales en español |
| `www/data/questions/local.AR.es.json` | Preguntas locales de Argentina |

Cada pregunta: `{"q": "texto", "o": ["correcta", "otra", "otra", "otra"], "c": 0, "t": "tema"}`. `c` es el índice de la correcta; el juego mezcla las opciones solo.

Para cambiar de temática o sumar un país, se agregan o editan estos JSON. El código (`www/js/game.js`) no se toca.

## Código

- `www/index.html`, `www/css/`, `www/fonts/`: pantalla y estilos (fuentes incluidas, funciona sin internet).
- `www/js/game.js`: motor (mapa de pases, partido, animaciones, estrellas, vidas, córner, racha diaria, estilos de personaje).
- `www/js/ads.js`: AdMob en el celular; en la web muestra anuncios simulados.
- `android/`: proyecto Android generado por Capacitor.
- `ios/`: proyecto de iPhone generado por Capacitor (Xcode, paquetes Swift).

## Probar

- **Android:** cada cambio en `main` compila un APK en GitHub (pestaña Actions, artefacto `de-potrero-a-la-final-apk`). Descargarlo en el celular e instalarlo (hay que permitir "instalar apps desconocidas").
- **iPhone:** en pausa hasta publicar en Google Play; solo se compila a mano (pestaña Actions, "Compilar iPhone"). Sin cuenta de Apple solo comprueba que compila. Con los secretos de abajo, la firma y la sube a TestFlight, y se instala desde la app TestFlight del iPhone.
- **Web:** `npm run serve` y abrir http://localhost:8080, o descargar el artefacto `de-potrero-a-la-final-web`.

## Versión para Google Play (.aab)

"Versión para Google Play" (pestaña Actions) compila y firma la `.aab` en cada cambio de `main` y también a mano con **Run workflow**. Se baja de Artifacts (`tactix11-play-aab`). El número de versión sube solo.

Secretos (Settings → Secrets and variables → Actions). Sin los dos primeros no compila nada:

| Secreto | Qué es |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | La clave de subida (`tactix11-subida.jks`) en base64 |
| `ANDROID_KEYSTORE_PASSWORD` | Su contraseña |
| `GOOGLE_SERVICES_JSON` | Contenido completo de `google-services.json` (app de Android `com.tactix.trivia` en Firebase). Lo usa también el APK de prueba |

La clave nunca va en el repositorio. Si se pierde, se pide otra en Play Console → Firma de apps de Play → Solicitar restablecimiento de la clave de subida.

Esta versión apaga `testTools` (`scripts/web-play.mjs`): compras reales, sin "Empezar de cero" ni textos de prueba. El APK de prueba lo deja prendido y entrega las compras sin cobrar.

### Compras

`www/js/iap.js` habla con Google Play y `iapGrant` (`www/js/game.js`) dice qué entrega cada producto. Los IDs tienen que existir y estar activos en Play Console:

| ID en Play | Código | Se puede repetir |
| --- | --- | --- |
| `premium` | `prem` | No |
| `monedas_1000` | `c1` | Sí |
| `monedas_5000` | `c2` | Sí |
| `gemas_50` | `g1` | Sí |
| `pase_evento` | `evpass` | Sí |

El premio se entrega primero y después se le avisa a Google. Si la app se cierra en el medio, se entrega al volver a abrirla. Las compras se comprueban solo en el teléfono: para validarlas en un servidor hacen falta las functions (plan Blaze).

## Antes de publicar en Google Play

- [x] IDs reales de AdMob en Android (`www/js/ads.js` y `android/app/src/main/AndroidManifest.xml`). La versión de Play pide anuncios reales; el APK de prueba, los de prueba.
- [ ] Configurar el mensaje de consentimiento (Europa y Reino Unido) en AdMob, sección Privacidad y mensajes.
- [ ] Política de privacidad publicada (Tiiny Host) y formulario de Seguridad de los datos.
- [ ] Ícono y pantalla de inicio.
- [ ] Ilustraciones finales en estilo animé shonen.

## Chat de duelos y denuncias

- **Chat:** en Desafíos, cada duelo por turnos con un amigo tiene un botón 💬. Respeta el ajuste de chat del Perfil (libre, solo frases o apagado; los menores solo frases). El texto se filtra (malas palabras en es/en/de/fr/it/pt, enlaces, correos y teléfonos) al mandar y al mostrar. Los mensajes viven en `duels/{id}/chat` y solo los escriben los dos jugadores si son amigos.
- **Denuncias:** ⚑ al lado de cada mensaje del rival, y "Denunciar una respuesta incorrecta" al final de cada partida. Se guardan en la colección `reports` (una por persona y por pregunta o mensaje).
- **Revisarlas:** en la consola de Firebase (Firestore → `reports`) o en la app: tocar 5 veces la tarjeta "Tu ID" en Desafíos. La primera vez muestra el ID del teléfono; hay que crear en Firestore la colección `admins` con un documento cuyo ID sea ese. Desde ahí se marcan como resueltas o descartadas.
- La notificación de mensajes nuevos es la función `avisarChat` (`functions/index.js`); se sube con `firebase deploy --only functions`.

## Cuenta, bloqueos y reglas

- **Eliminar la cuenta:** Perfil → «Eliminar mi cuenta» borra desde el teléfono todo lo del jugador (`deleteAccount` en `src/duel.js`), sin functions. Las denuncias se conservan. Si alguien lo pide por correo, hay que borrarlo a mano en la consola de Firebase (Authentication y Firestore, buscando por su ID).
- **Bloquear y denunciar jugadores:** botón ⚑ en mensajes, solicitudes, buscador, grupos y equipos. Los bloqueos viven en `blocks/{quien bloquea}_{bloqueado}`; las reglas impiden que la persona bloqueada mande solicitudes, desafíos o invitaciones.
- **Reglas de uso y privacidad:** `www/reglas.html` y `www/privacidad.html`. Se aceptan en la bienvenida o antes de chatear o crear un grupo o equipo.
- **Página pública:** `.github/workflows/politica.yml` publica esas dos páginas, no el juego, en https://de-potrero-a-la-final.web.app/privacidad.html cada vez que cambian en `main`.
- **Probabilidades de los sobres:** `ODDS` en `www/js/game.js`; el mismo valor se usa para sortear y para mostrar.

## iPhone: secretos de GitHub para TestFlight

Se cargan en Settings → Secrets and variables → Actions del repositorio.

| Secreto | Qué es |
| --- | --- |
| `APPLE_TEAM_ID` | Team ID de 10 letras de la cuenta de Apple Developer (Membership details) |
| `APP_STORE_CONNECT_KEY_ID` | Key ID de la clave de la API de App Store Connect (rol Admin) |
| `APP_STORE_CONNECT_ISSUER_ID` | Issuer ID que aparece arriba de la lista de claves |
| `APP_STORE_CONNECT_KEY` | Contenido completo del archivo `AuthKey_XXXX.p8` |
| `GOOGLE_SERVICE_INFO_PLIST` | Contenido completo de `GoogleService-Info.plist` (app de iOS en Firebase) |

Antes de publicar en el App Store: reemplazar el ID de prueba de AdMob en `ios/App/App/Info.plist` y los IDs de anuncios de iOS en `www/js/ads.js`.
