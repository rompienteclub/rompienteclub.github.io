"""Input validation shared by the UI and the inference handler."""
from PIL import Image, ImageOps

def prepare_person(image, consent):
    if not consent:
        raise ValueError('Necesitamos tu autorización para procesar esta foto.')
    if not isinstance(image, Image.Image):
        raise ValueError('Subí una foto tuya de frente, con ropa y las piernas visibles.')
    if image.width < 256 or image.height < 256:
        raise ValueError('La foto es muy pequeña. Usá una de al menos 256 × 256 píxeles.')
    if image.width * image.height > 24_000_000:
        raise ValueError('La foto es demasiado grande. Subí una de hasta 24 megapíxeles.')
    try:
        image = ImageOps.exif_transpose(image).convert('RGB')
    except (ValueError, SyntaxError, OSError):
        raise ValueError('No pudimos leer esa foto. Probá con otra imagen JPG o PNG.') from None
    image.thumbnail((1536, 2048))
    # A fresh image drops EXIF and other source metadata before inference.
    clean = Image.new('RGB', image.size)
    clean.paste(image)
    return clean

def choose_product(products, code):
    for product in products:
        if product['code'] == code and any(q > 0 for q in product['stock'].values()):
            return product
    raise ValueError('Elegí un modelo con cupo en preventa.')
