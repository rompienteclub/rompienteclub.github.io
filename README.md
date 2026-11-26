# Rompiente Club

## Abrir esta versión

Extraé el ZIP completo y abrí index.html. Los archivos styles.css, catalogo.js, pedido.mjs y la carpeta assets deben quedar junto al HTML. No hace falta instalar nada.

## Cambios de esta versión

- Pedido de varios modelos y talles: cantidades limitadas al stock cargado, total en UYU y mensaje único para WhatsApp. La selección se guarda hasta 30 días en este navegador y se revalida contra precios y stock actuales al abrir la web. No reserva unidades ni confirma una venta.
- Botón «Mi pedido» en la cabecera y resumen flotante cuando hay prendas seleccionadas.
- Siete fotos reales adicionales en seis modelos: R05, R06, R08, R09, R19 y R21. Se seleccionan dentro del visor; se mantienen los originales del catálogo.
- Botón para elegir el modelo directamente desde el visor de fotos.
- Preguntas frecuentes sobre talles, pedidos, confirmación y coordinación por WhatsApp. No se publicaron costos, plazos ni condiciones de cambio no confirmados.
- Tabla de talles completa al final de la página, con las mismas medidas de la guía de cada ficha.
- Mix de Sumo reggae de DJ Tannat, aportado por el usuario: 46 min 41 s. Se conserva el audio MP3 sin recomprimir, dividido en doce archivos para carga progresiva. Pasa de una parte a otra y vuelve al inicio al terminar. Control de música en la cabecera y volumen en el pie.
- Deep Swell figura como Billabong en su ficha y en el visor.

- Franja en bucle continuo, sin pausa al pasar el mouse y con cada repetición cubriendo al menos el ancho de pantalla.
- La música intenta iniciarse al abrir; si el navegador bloquea el sonido, reintenta con el primer clic o interacción de teclado. El botón permite silenciarla y recuerda esa elección.
- La música se pausa al ocultar la pestaña o activar el sonido del reel. El video en silencio puede reproducirse con la música de fondo.
- El audio anterior dejó de usarse. El reproductor toma assets/sumo-mix-00.mp3 a sumo-mix-11.mp3. La preferencia de silencio y el volumen elegido se siguen respetando.

- Portada con Tidal Blue y After Dark (Red Bull / Alpinestars).
- Se retiró la leyenda debajo del video.
- Se agregaron título, descripción y foto de vista previa para compartir el enlace de GitHub Pages.

- Seis stickers originales de Rompiente: tiburón, tortuga, miembro del club, surfista, combi y ola shaka.
- Sección «Así quedan puestos» antes del catálogo, con el reel de la piscina descargado de @rompienteclub y guardado dentro de assets como MP4. No requiere abrir Instagram.
- El video se reproduce en silencio al entrar en pantalla y se pausa al salir. Sus controles permiten pausarlo o activar el sonido. Si el dispositivo pide reducir el movimiento, la reproducción se inicia manualmente.
- El archivo se optimizó a H.264/AAC, 720 × 1280, manteniendo el encuadre y los 11,87 segundos del reel.

- Los 14 modelos cuestan $1.800. Los pedidos por WhatsApp toman ese precio de cada ficha.
- Entrada suave de la portada y de las fichas al recorrer el catálogo.
- Franja animada con la identidad de Rompiente.
- Filtros de talle visibles al bajar por los modelos.
- Botones Anterior y Siguiente dentro del visor de fotos. En escritorio también funcionan las teclas de dirección, salvo al recorrer una foto ampliada.
- La guía también se cierra al tocar fuera de ella.
- Las animaciones respetan la preferencia del dispositivo de reducir movimiento.

Se conservaron las fotos, las marcas, los nombres, las cantidades y los talles del catálogo que enviaste. Las cantidades no se sincronizan con las ventas: hay que actualizarlas manualmente.

## Aplicar en tu carpeta actual

Guardá una copia de tu carpeta actual. Copiá index.html, styles.css, catalogo.js, pedido.mjs y assets desde este ZIP a la carpeta rompiente y aceptá reemplazar los archivos. Después abrí index.html y actualizá con Ctrl + F5.

Sitio preparado para GitHub Pages en https://benjaamaccio.github.io/rompiente/. El catálogo se sirve desde la raíz de main, sin compilación.

## Actualizar precios y stock

Precio: en index.html, buscá la ficha por su data-code y editá el texto de .price. El mensaje de WhatsApp toma ese importe. Si el precio común cambia, actualizá también el encabezado del catálogo.

Stock: cada botón tiene el talle en data-s y la cantidad en data-q. Usá disabled cuando la cantidad sea 0 y actualizá el total visible de .stock. El filtro toma la disponibilidad de los botones.
