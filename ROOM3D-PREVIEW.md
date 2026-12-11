# Rompiente Room 3D — V4 / borrador de desarrollo

No fusionar con main ni habilitar como catálogo definitivo todavía.

## Prueba local

```sh
git clone --branch catalogo-3d https://github.com/rompienteclub/rompienteclub.github.io.git rompiente-3d
cd rompiente-3d
python3 -m http.server 8000
```

Abrir `http://localhost:8000/?room3d=1#modelos`. Sin el parámetro, permanece el catálogo clásico.

## Estado

- 14 modelos, 28 texturas de frente/dorso reconstruidas desde referencias fotográficas y 28 tiras laterales estimadas. No son escaneos. La textura lateral no acredita la posición exacta de estampados o bolsillos.
- Manifest inline provisional de 2.14 MB; optimizar carga por producto antes de publicar.
- R21 conserva una marca de agua de la fuente. Verificar derechos de uso y coincidencia exacta de variante de todas las imágenes antes de publicar. Revisar bordes, pliegues, continuidad y diferencias de color.
- Prueba local de controles en Chromium a 390 px mediante render Canvas: 14 selecciones, botones de giro, carrito simulado y retorno al catálogo clásico sin errores JS durante esa prueba. WebGL no disponible en el entorno. No se ha verificado la compra real, stock en vivo, Safari, GPU ni el archivo autocontenido completo.
- Mantener stock/carrito original y verificar flujo end-to-end antes de activar. No cambiar despliegue de GitHub Pages ni main.
