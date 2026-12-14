# Rompiente Club

## Inventario conectado a Google Sheets · 8/12/2026

La pestaña `inventario NO TOCAR` de la planilla del negocio alimenta las cantidades de la web por código (R01, R04, etc.) y talle (32, 34, 36, 38). Solo esa pestaña se utiliza en la publicación del CSV; no se necesita publicar `gastos` ni `ventas`. Las fórmulas actuales descuentan las cantidades registradas en `ventas` cuando la columna `¿Señó 50%?` contiene `Sí`. No editar manualmente las fórmulas.

`inventario.mjs` consulta el CSV al abrir la web, cada 15 segundos mientras está visible, al volver a la pestaña y al recuperar conexión. Google puede tardar unos minutos en republicar una edición. Actualiza talles, filtros, sellos, visor y cantidades del pedido, recalculando el descuento y la seña si cambió una selección. No consume créditos de IA ni necesita tener ChatGPT abierto. No confirma reservas ni bloquea stock: el cupo se confirma por WhatsApp.

Las filas faltantes conservan el stock anterior. R23 y R24 ya están incorporados a la planilla. Una celda vacía, cantidad negativa, código duplicado o total inconsistente invalida la lectura sin borrar cantidades. En una falla de Google se conserva el último stock de esa visita y se reintenta. `catalog-data.json` y el HTML son el respaldo de carga, no se reescriben por cada cambio del Sheet.

Verificación: `node --test tests/inventario.test.mjs tests/shop.test.mjs tests/surf-game.test.mjs`. Para comprobar la conexión desde el navegador, abrir `estado-inventario.html` en la web oficial. El diagnóstico solo lee los datos y muestra la última consulta y el intervalo observado; no modifica ventas ni stock.

## Abrir esta versión

Extraé el ZIP completo y abrí index.html. Los archivos styles.css, catalogo.js, pedido.mjs y la carpeta assets deben quedar junto al HTML. No hace falta instalar nada.

## Cambios de esta versión

- Entrada con el sticker original del viejo surfeando la ola. El botón «Entrar con música» inicia el mix de Sumo y, al confirmarse la reproducción, muestra una transición de izquierda a derecha y abre el catálogo. No hay botón para saltar la entrada. Se respeta la preferencia de movimiento reducido.
- El clic de entrada se solicita en cada visita. No puede comprobarse el volumen físico del dispositivo; después de entrar se conservan el control de volumen y la pausa. Si el audio falla, la entrada permite reintentar.
- Con 3 prendas o más, todas las prendas del pedido cuestan $1.600. Con 1 o 2, $1.800 cada una. Cantidades, subtotales, ahorro y mensaje de WhatsApp se recalculan también al quitar prendas o recuperar un pedido guardado.
- Neon Reef confirmado como Billabong. Se retiró la mención a 14 diseños de la portada.
- Antes de elegir talle se muestra un único botón de selección. La consulta directa por WhatsApp aparece al seleccionar un talle disponible.

- Pedido de varios modelos y talles: cantidades limitadas al stock cargado, total en UYU y mensaje único para WhatsApp. La selección se guarda hasta 30 días en este navegador y se revalida contra precios y stock actuales al abrir la web. No reserva unidades ni confirma una venta.
- Botón «Mi pedido» en la cabecera y resumen flotante cuando hay prendas seleccionadas.
- Siete fotos reales adicionales en seis modelos: R05, R06, R08, R09, R19 y R21. Se seleccionan dentro del visor; se mantienen los originales del catálogo.
- Botón para elegir el modelo directamente desde el visor de fotos.
- Preguntas frecuentes sobre talles, pedidos, confirmación y coordinación por WhatsApp. No se publicaron costos, plazos ni condiciones de cambio no confirmados.
- Tabla de talles completa al final de la página, con las mismas medidas de la guía de cada ficha.
- Mix de Sumo reggae de DJ Tannat, aportado por el usuario: 46 min 41 s. Se conserva el audio MP3 sin recomprimir, dividido en doce archivos para carga progresiva. Pasa de una parte a otra y vuelve al inicio al terminar. Control de música en la cabecera y volumen en el pie.
- Deep Swell figura como Billabong en su ficha y en el visor.

- Franja en bucle continuo, sin pausa al pasar el mouse y con cada repetición cubriendo al menos el ancho de pantalla.
- La música se inicia al tocar «Entrar con música». Al entrar se activa el sonido; el botón de la cabecera permite pausarlo y el volumen se conserva entre visitas.
- La música se pausa al ocultar la pestaña o activar el sonido del reel. El video en silencio puede reproducirse con la música de fondo.
- El audio anterior dejó de usarse. El reproductor toma assets/sumo-mix-00.mp3 a sumo-mix-11.mp3. La preferencia de silencio y el volumen elegido se siguen respetando.

- Portada con Tidal Blue y After Dark (Red Bull / Alpinestars).
- Se retiró la leyenda debajo del video.
- Se agregaron título, descripción y foto de vista previa para compartir el enlace de GitHub Pages.

- Seis stickers originales de Rompiente: tiburón, tortuga, miembro del club, surfista, combi y ola shaka.
- Sección «Así quedan puestos» antes del catálogo, con el reel de la piscina descargado de @rompienteclub y guardado dentro de assets como MP4. No requiere abrir Instagram.
- El video se reproduce en silencio al entrar en pantalla y se pausa al salir. Sus controles permiten pausarlo o activar el sonido. Si el dispositivo pide reducir el movimiento, la reproducción se inicia manualmente.
- El archivo se optimizó a H.264/AAC, 720 × 1280, manteniendo el encuadre y los 11,87 segundos del reel.

- Las fichas muestran $1.800 por unidad y el catálogo explica la oferta de 3 o más a $1.600 cada uno. El pedido completo por WhatsApp incorpora el descuento cuando corresponde.
- Entrada suave de la portada y de las fichas al recorrer el catálogo.
- Franja animada con la identidad de Rompiente.
- Filtros de talle visibles al bajar por los modelos.
- Botones Anterior y Siguiente dentro del visor de fotos. En escritorio también funcionan las teclas de dirección, salvo al recorrer una foto ampliada.
- La guía también se cierra al tocar fuera de ella.
- Las animaciones respetan la preferencia del dispositivo de reducir movimiento.

Se conservaron las fotos, las marcas, los nombres, las cantidades y los talles del catálogo que enviaste. Las cantidades no se sincronizan con las ventas: hay que actualizarlas manualmente.

## Aplicar en tu carpeta actual

Guardá una copia de tu carpeta actual. Copiá index.html, styles.css, catalogo.js, pedido.mjs y assets desde este ZIP a la carpeta rompiente y aceptá reemplazar los archivos. Después abrí index.html y actualizá con Ctrl + F5.

Sitio preparado para GitHub Pages en https://rompienteclub.github.io/. El catálogo se sirve desde la raíz de main, sin compilación.

## Actualizar precios y stock

Precio: en index.html, buscá la ficha por su data-code y editá el texto de .price. El mensaje de WhatsApp toma ese importe. Si el precio común cambia, actualizá también el encabezado del catálogo.

Stock: cada botón tiene el talle en data-s y la cantidad en data-q. Usá disabled cuando la cantidad sea 0 y actualizá el total visible de .stock. El filtro toma la disponibilidad de los botones.

## Mejoras de diciembre de 2026

Ver CAMBIOS-2026-12-02.md para el detalle implementado, las exclusiones y las integraciones pendientes. El inventario se edita desde catalog-data.json y se publica ejecutando python3 scripts/catalog.py antes de subir los cambios. No usar el HTML como una segunda fuente de stock.

Para revisar localmente esta versión con módulos JavaScript, iniciar python3 -m http.server 8080 en esta carpeta y abrir http://localhost:8080. Abrir directamente index.html como file:// puede bloquear los módulos en algunos navegadores. GitHub Pages los sirve normalmente.

## Preventa

Todos los modelos se presentan como preventa. Se mantiene el inventario cargado: los talles sin cupo siguen deshabilitados. La seña es el 50% del total de prendas después del descuento por cantidad; el saldo es el otro 50% cuando esté listo para entregar. El envío se coordina por separado. La reserva requiere confirmación de cupo y recepción de la seña por WhatsApp; la selección del navegador no descuenta stock. No hay fecha de entrega publicada.

## Entrada y ayuda de talles · lanzamiento

Entrada en HTML/CSS estilo afiche: música iniciada por acción explícita,
ola animada y oferta 3+ a $1.600 c/u (11,1% respecto de $1.800; $600 de
ahorro por 3). La seña es el 50%; no se publican fechas de llegada.
La comparación de talles acepta cintura en plano o contorno de una PRENDA,
y muestra un talle mayor para comparar si el cliente busca más holgura.
No recibe peso/altura ni altera la foto para simular un calce físico.
La demo externa se retiró del sitio tras comprobar que no conserva el largo
y el diseño de forma suficientemente fiel. El servicio propio sigue sin publicar.

Validación: pruebas Node, catálogo Python, entradas del probador y revisión
de escritorio de la entrada con música, comparación de talles y demo externa.
No se validó generación real en GPU ni un probador automático en producción.

## Entrada adaptable y retiro del probador · 4/12/2026

La entrada usa dos columnas desde 800 px y una composición vertical debajo de ese ancho. Se quitaron el marco vertical y la trama de líneas del fondo. El foco inicial va al diálogo; el botón conserva su indicador al navegar con teclado.

Se deshabilitó y retiró la demo de prueba virtual de la navegación y de las dos rutas antiguas. Una prueba de inferencia con Tidal Blue no conservó el largo y dejó ropa original visible; el cliente autorizó retirarla si no ofrecía una representación fiel. Las rutas antiguas ofrecen acceso a medidas y catálogo, sin iframe, descarga de imágenes ni carga de fotos personales. Los archivos de investigación del backend quedan fuera del flujo público. La guía de talles queda enlazada en navegación y portada.

## Portada y referencias de talles · 4/12/2026

El cartel del 50% ocupa espacio propio encima de las fotos y no se superpone a los modelos. La entrada incorpora un balanceo suave con preferencia de movimiento reducido respetada. Las letras en la guía son orientativas: 32≈M, 34≈L, 36≈XL y 38≈XL/XXL. La correspondencia cambia por marca y no es una validación de los modelos importados; se mantienen las medidas de la prenda y la selección numérica. Fuentes consultadas: https://www.billabong.com/pages/size-chart-mens-clothing (38=XL) y https://www.quiksilver.com/pages/size-chart-mens-apparel (38=XXL).

El nuevo sticker en assets/sticker-surfista-hd.png se generó a partir del original para limpiar el borde y mejorar la nitidez. Resolución real: 1318×1193 RGBA; no es 4K nativo. Se conserva el original de 350×317 y el archivo nuevo se usa en entrada y botón secreto, sin modificar los avatares del juego.
