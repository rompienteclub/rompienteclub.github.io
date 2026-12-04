"""Rompiente virtual try-on. Requires ZeroGPU or a dedicated CUDA GPU.
No commercial inference API, synthetic test result, or CPU fallback.
"""
import os
os.environ.setdefault('GRADIO_ANALYTICS_ENABLED', 'False')
import json
from pathlib import Path
import gradio as gr
import spaces
import torch
from PIL import Image
from huggingface_hub import hf_hub_download
from fashn_vton import TryOnPipeline
from validation import prepare_person, choose_product

ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / 'catalog-data.json').read_text())['products']
WEIGHTS = ROOT / 'weights'
# Download public model weights only; customer photos are never catalog assets.
hf_hub_download('fashn-ai/fashn-vton-1.5', 'model.safetensors', local_dir=WEIGHTS)
for name in ['yolox_l.onnx', 'dw-ll_ucoco_384.onnx']:
    hf_hub_download('fashn-ai/DWPose', name, local_dir=WEIGHTS / 'dwpose')
# Module-level CUDA placement is required by ZeroGPU's emulation system.
PIPELINE = TryOnPipeline(weights_dir=str(WEIGHTS), device='cuda')

def generate(person, code, consent):
    try:
        product = choose_product(DATA, code)
        photo = prepare_person(person, consent)
    except ValueError as error:
        raise gr.Error(str(error)) from None
    return infer(photo, product)

@spaces.GPU(duration=60)
def infer(photo, product):
    with Image.open(ROOT / product['tryon_image']) as original:
        garment = original.convert('RGB')
    with torch.inference_mode():
        result = PIPELINE(person_image=photo, garment_image=garment,
                          category='bottoms', garment_photo_type='flat-lay',
                          num_samples=1, num_timesteps=30, seed=42)
    return result.images[0], gr.update(link='https://rompienteclub.github.io/?modelo=' + product['code'].lower() + '#' + product['code'].lower(), visible=True)

CSS = """
.gradio-container {max-width:1040px!important;background:#f6efdf;color:#092638}
@font-face{font-family:Barlow;src:url('https://rompienteclub.github.io/assets/barlow-condensed-900-normal.woff2')}
h1,h2,h3 {font-family:Barlow,'Arial Narrow',sans-serif!important;font-weight:900!important}
#launch {background:#092638;color:#f6efdf;padding:24px;border-bottom:8px solid #ff8648}
#generate {background:#ff8648;color:#092638;font-weight:800}
"""
with gr.Blocks(title='Probador Rompiente', css=CSS, delete_cache=(300, 300)) as demo:
    gr.HTML('<div id="launch"><b>ROMPIENTE CLUB</b><h1>PROBATE LA PRÓXIMA OLA.</h1><p>Elegí tus Boardshorts. Mirá cómo podrían verse en vos.</p></div>')
    gr.Markdown('Simulación con IA: puede modificar detalles del diseño y no determina el talle. Usá también nuestra guía de medidas.')
    with gr.Row():
        with gr.Column():
            photo = gr.Image(label='1. Tu foto de frente, con ropa y piernas visibles', type='pil', sources=['upload'], format='jpeg')
            model = gr.Dropdown(label='2. Elegí tus Boardshorts', choices=[(p['name']+' · '+p['code'], p['code']) for p in DATA if any(p['stock'].values())])
            garment_preview = gr.Image(label='El modelo elegido', interactive=False, height=260)
            consent = gr.Checkbox(label='Soy mayor de 18 años, la foto es mía o tengo permiso y autorizo su procesamiento por Hugging Face para esta prueba.', value=False)
            run = gr.Button('VER CÓMO ME QUEDAN', elem_id='generate', variant='primary')
        with gr.Column():
            output = gr.Image(label='Tu prueba virtual · Generada con IA', interactive=False, format='png')
            reserve = gr.Button('ELEGIR TALLE Y RESERVAR', link='https://rompienteclub.github.io/', visible=False)
    gr.Markdown('Usamos FASHN VTON v1.5 abierto. El alojamiento gratuito puede tener colas o límites. No publicamos tus fotos en el catálogo. Los archivos temporales de esta aplicación se limpian periódicamente; la plataforma también procesa la solicitud según sus políticas.')
    def preview_product(code):
        try:
            product = choose_product(DATA, code)
        except ValueError:
            return None
        with Image.open(ROOT / product['tryon_image']) as picture:
            return picture.convert('RGB')
    model.change(preview_product, inputs=model, outputs=garment_preview, api_name=False)
    run.click(generate, inputs=[photo, model, consent], outputs=[output, reserve], api_name=False, concurrency_limit=1)
if __name__ == '__main__':
    demo.queue(max_size=8).launch(max_file_size='10mb')
