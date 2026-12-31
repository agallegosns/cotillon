# El Cotillón

Concurso familiar para jugar en la tele, por equipos y con un móvil por equipo. No hace falta presentador.

1. Abre https://agallegosns.github.io/cotillon/ en el ordenador de la tele y pulsa «Esta es la pantalla».
2. El portavoz de cada equipo escanea el código con su móvil.
3. Pulsad «Empezar» en cualquiera de los móviles.

Los textos y las pruebas están en `contenido.js`. Los móviles se comunican por un servicio público de mensajes (MQTT), con los datos cifrados con una clave que solo va en el código QR.

Incluye [MQTT.js](https://github.com/mqttjs/MQTT.js) y [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), ambos con licencia MIT.
