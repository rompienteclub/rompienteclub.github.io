# Alternativa disponible hoy: demo externa

La configuración está en modo external-demo y apunta al Space público oficial
de FASHN. La página permite descargar la foto del Boardshort elegido, abrir
la demo y cargar manualmente ambas fotos, con instrucciones en español.
No usa el token de otra persona ni evade cuotas. No afirma que la demo tenga
SLA, reserva de GPU, acceso ilimitado ni validación visual de nuestros diseños.
No es el servicio propio de Rompiente: se identifica como demo externa.
El iframe solo se carga tras el clic del visitante; siempre queda el enlace
para abrir el servicio directamente si el iframe falla o hay problemas de cuota.
La disponibilidad observada hoy no garantiza futuras pruebas exitosas.

Para el servicio propio, seguir los pasos de abajo; al tenerlo operativo,
cambiar mode por own-space y spaceUrl por su URL real.

# Probador Rompiente · estado de entrega

Implementación para FASHN VTON v1.5 abierto. No requiere la API comercial.
Todavía NO se ejecutó inferencia real: esta máquina no tiene GPU CUDA.
El enlace se publica cuando enabled=true; external-demo identifica la alternativa externa.
El generador no garantiza logos exactos ni talles: validarlo con nuestras prendas.

## Publicar en un Space propio sin activar pagos

1. Ejecutar `python3 probador/prepare-space.py` desde el repositorio.
2. Crear un Space público Gradio en Hugging Face. Elegir ZeroGPU si la cuenta
   es elegible. No seleccionar GPU de pago ni activar recargas automáticas.
3. Subir el CONTENIDO de `probador/service/` a la raíz del Space: app.py,
   validation.py, requirements.txt, packages.txt, README.md, catalog-data.json,
   y garments/. No subir fotos personales, pesos descargados ni credenciales.
4. Esperar a que termine la instalación y descarga de pesos. La primera carga
   descarga ~2 GB y modelos auxiliares. Los errores de compatibilidad de
   ZeroGPU/ONNX, las cuotas y los tiempos reales deben verificarse ahí.
5. Hacer pruebas con fotos autorizadas de adultos, ropa puesta y piernas visibles:
   Monster, cuadros, circular y Red Bull. Revisar posición de logos, largo,
   bolsillos, preservación del cuerpo y errores sin rostro/piernas visibles.
   No habilitar al público si no pasa la revisión de fidelidad.
6. Obtener la URL HTTPS *.hf.space real. En probador/config.json escribirla
   en spaceUrl y cambiar enabled a true. Subir a GitHub Pages: recién entonces
   aparece «Probador virtual» en la navegación. El catálogo funciona aunque
   el proveedor esté caído. La cuota agotada se muestra en el propio Space.
7. El botón del resultado vuelve al modelo correcto para elegir talle y reservar.
   No significa que el calce físico haya sido verificado.

## Privacidad y límites

La carga de foto exige consentimiento y declaración de mayoría de edad.
Antes de inferencia se valida tamaño/resolución y se quitan metadatos.
Límite de entrada 10 MB, cola 8, una ejecución simultánea.
Gradio crea archivos temporales; limpieza programada cada 5 minutos para
archivos de más de 5 minutos, sin prometer eliminación instantánea de cachés
ni de la infraestructura de Hugging Face. No usamos fotos para entrenar.
No se registran imágenes ni se incorporan al catálogo.
No se desactiva ninguna protección del alojamiento o de la plataforma.

## Verificaciones locales

`node --test tests/*.test.mjs`
`python3 tests/catalog.test.py`
`python3 tests/tryon_test.py`
`python3 -m py_compile probador/service/app.py probador/service/validation.py`

## Patch Juan

Integradas sus correcciones de mensaje de seña, redondeo, agotados y CTA.
Se corrigió su test de pedido vacío (operaba sobre dos instancias distintas).
El generador del catálogo mantiene las correcciones de agotado a futuro.
Los placeholders de hashes no se necesitan al integrar por contexto; los
conteos de líneas inconsistentes del patch original se evitaron aplicando
las modificaciones revisadas. Se entrega un nuevo patch generado por Git.
