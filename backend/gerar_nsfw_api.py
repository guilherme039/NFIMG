"""
API REST para geração de imagens NSFW usando Stable Diffusion WebUI
Conecta-se ao AUTOMATIC1111 WebUI via API
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import requests
import base64
import os
from datetime import datetime
from pathlib import Path

app = Flask(__name__)
CORS(app)  # Permite requisições do frontend React

# Configurações
SD_WEBUI_URL = "http://127.0.0.1:7860"  # URL do Stable Diffusion WebUI
OUTPUT_DIR = Path("saida_nsfw")
OUTPUT_DIR.mkdir(exist_ok=True)

# Configurações de prompts fixas (sem dependência de arquivo JSON)
PROMPTS_CONFIG = {
    "personagens": [
        {
            "nome": "Bella",
            "descricao": "morena cabelo longo olhos verdes seios médios bunda empinada",
            "prompt_base": "beautiful 22 year old anime girl, long dark hair, green eyes, medium breasts, perfect round ass, tanned skin"
        },
        {
            "nome": "Ju",
            "descricao": "loira siliconada bunda gigante cara de safada",
            "prompt_base": "sexy blonde anime girl, silicone breasts, huge ass, slutty face expression, light skin"
        },
        {
            "nome": "Mah",
            "descricao": "mulata cacheada tatuada pele bronzeada",
            "prompt_base": "beautiful mulata anime girl, curly hair, tattoos, bronze skin, athletic body"
        },
        {
            "nome": "Custom",
            "descricao": "Personagem customizado",
            "prompt_base": ""
        }
    ],
    "estilos": {
        "realista": "masterpiece, best quality, ultra realistic anime art, highly detailed, 8k, photorealistic anime style",
        "anime_classico": "masterpiece, best quality, anime style, cel shaded, vibrant colors, detailed lineart",
        "hentai": "masterpiece, best quality, hentai style, explicit, uncensored, highly detailed genitals"
    },
    "poses": {
        "frontal": "completely naked, full frontal nudity, legs spread wide, lying on bed, facing camera",
        "doggy": "completely naked, on all fours, ass up, looking back at camera, doggy style position",
        "sentada": "completely naked, sitting with legs spread, pussy visible, seductive pose",
        "pe": "completely naked, standing, full body shot, confident pose, hands on hips"
    },
    "detalhes_nsfw": {
        "explicito": "explicit pussy, detailed labia, wet pussy, visible anus, hard nipples, sweat, glossy skin",
        "ahegao": "ahegao face, tongue out, drooling, rolling eyes, flushed cheeks",
        "suave": "nude, bare breasts, nipples visible, suggestive pose"
    },
    "qualidade": {
        "ultra": "masterpiece, best quality, ultra detailed, 8k, ray tracing, perfect anatomy, professional lighting",
        "alta": "masterpiece, best quality, highly detailed, perfect anatomy, good lighting",
        "media": "good quality, detailed, anime style"
    },
    "negative_prompt": "blurry, ugly, deformed, extra limbs, bad anatomy, bad hands, text, watermark, signature, username, artist name, censored, mosaic censoring, bar censor, clothes, underwear, panties, bra, child, loli, young, minor, low quality, worst quality, normal quality, lowres, jpeg artifacts"
}


def gerar_imagem_sd(prompt, negative_prompt, width=1024, height=1536, steps=30, cfg_scale=7, sampler="DPM++ 2M Karras", seed=-1, model=None):
    """
    Gera imagem usando a API do Stable Diffusion WebUI
    """
    payload = {
        "prompt": prompt,
        "negative_prompt": negative_prompt,
        "steps": steps,
        "cfg_scale": cfg_scale,
        "width": width,
        "height": height,
        "sampler_name": sampler,
        "seed": seed,
        "n_iter": 1,
        "batch_size": 1,
    }
    
    # Se modelo específico foi fornecido, adiciona ao payload
    if model:
        payload["override_settings"] = {
            "sd_model_checkpoint": model
        }
    
    try:
        response = requests.post(f"{SD_WEBUI_URL}/sdapi/v1/txt2img", json=payload, timeout=300)
        response.raise_for_status()
        
        result = response.json()
        
        if "images" in result and len(result["images"]) > 0:
            return result["images"][0]  # Retorna base64 da primeira imagem
        else:
            raise Exception("Nenhuma imagem foi gerada")
            
    except requests.exceptions.RequestException as e:
        raise Exception(f"Erro ao conectar com Stable Diffusion WebUI: {str(e)}")


@app.route('/api/health', methods=['GET'])
def health_check():
    """Verifica se a API e o SD WebUI estão funcionando"""
    try:
        response = requests.get(f"{SD_WEBUI_URL}/sdapi/v1/sd-models", timeout=5)
        models = response.json()
        return jsonify({
            "status": "ok",
            "sd_webui_connected": True,
            "models_available": len(models),
            "models": [m["title"] for m in models]
        })
    except:
        return jsonify({
            "status": "error",
            "sd_webui_connected": False,
            "message": "Stable Diffusion WebUI não está rodando. Inicie com --api"
        }), 503


@app.route('/api/personagens', methods=['GET'])
def listar_personagens():
    """Retorna lista de personagens disponíveis"""
    return jsonify(PROMPTS_CONFIG["personagens"])


@app.route('/api/configuracoes', methods=['GET'])
def listar_configuracoes():
    """Retorna todas as configurações disponíveis"""
    return jsonify(PROMPTS_CONFIG)


@app.route('/api/generate', methods=['POST'])
def gerar_imagem():
    """
    Endpoint principal para geração de imagens
    
    Body JSON:
    {
        "personagem": "Bella",  // ou "Custom"
        "prompt_custom": "",  // usado se personagem = "Custom"
        "estilo": "realista",
        "pose": "frontal",
        "detalhes": "explicito",
        "qualidade": "ultra",
        "width": 1024,
        "height": 1536,
        "steps": 30,
        "cfg_scale": 7,
        "sampler": "DPM++ 2M Karras",
        "seed": -1,
        "model": "ponyDiffusionV6XL.safetensors"  // opcional
    }
    """
    try:
        data = request.json
        
        # Monta o prompt completo
        personagem_nome = data.get("personagem", "Bella")
        personagem = next((p for p in PROMPTS_CONFIG["personagens"] if p["nome"] == personagem_nome), None)
        
        if not personagem:
            return jsonify({"error": "Personagem não encontrado"}), 400
        
        # Prompt base
        if personagem_nome == "Custom":
            prompt_base = data.get("prompt_custom", "")
        else:
            prompt_base = personagem["prompt_base"]
        
        # Adiciona estilo, pose, detalhes e qualidade
        estilo = PROMPTS_CONFIG["estilos"].get(data.get("estilo", "realista"), "")
        pose = PROMPTS_CONFIG["poses"].get(data.get("pose", "frontal"), "")
        detalhes = PROMPTS_CONFIG["detalhes_nsfw"].get(data.get("detalhes", "explicito"), "")
        qualidade = PROMPTS_CONFIG["qualidade"].get(data.get("qualidade", "ultra"), "")
        
        # Monta prompt final
        prompt_completo = f"{qualidade}, {estilo}, {prompt_base}, {pose}, {detalhes}"
        
        # Negative prompt
        negative_prompt = PROMPTS_CONFIG["negative_prompt"]
        
        # Parâmetros de geração
        width = data.get("width", 1024)
        height = data.get("height", 1536)
        steps = data.get("steps", 30)
        cfg_scale = data.get("cfg_scale", 7)
        sampler = data.get("sampler", "DPM++ 2M Karras")
        seed = data.get("seed", -1)
        model = data.get("model", None)
        
        # Gera a imagem
        image_base64 = gerar_imagem_sd(
            prompt=prompt_completo,
            negative_prompt=negative_prompt,
            width=width,
            height=height,
            steps=steps,
            cfg_scale=cfg_scale,
            sampler=sampler,
            seed=seed,
            model=model
        )
        
        # Salva a imagem
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{personagem_nome}_{timestamp}.png"
        filepath = OUTPUT_DIR / filename
        
        # Decodifica e salva
        image_data = base64.b64decode(image_base64)
        with open(filepath, "wb") as f:
            f.write(image_data)
        
        return jsonify({
            "success": True,
            "image": f"data:image/png;base64,{image_base64}",
            "filename": filename,
            "prompt": prompt_completo,
            "seed": seed
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/images/<filename>', methods=['GET'])
def get_image(filename):
    """Retorna uma imagem salva"""
    filepath = OUTPUT_DIR / filename
    if filepath.exists():
        return send_file(filepath, mimetype='image/png')
    return jsonify({"error": "Imagem não encontrada"}), 404


@app.route('/api/images', methods=['GET'])
def listar_imagens():
    """Lista todas as imagens geradas"""
    images = []
    for filepath in OUTPUT_DIR.glob("*.png"):
        images.append({
            "filename": filepath.name,
            "created": datetime.fromtimestamp(filepath.stat().st_mtime).isoformat(),
            "size": filepath.stat().st_size
        })
    
    # Ordena por data de criação (mais recente primeiro)
    images.sort(key=lambda x: x["created"], reverse=True)
    return jsonify(images)


if __name__ == "__main__":
    print("=" * 60)
    print("🔥 API de Geração NSFW Anime")
    print("=" * 60)
    print(f"📁 Imagens serão salvas em: {OUTPUT_DIR.absolute()}")
    print(f"🌐 Stable Diffusion WebUI: {SD_WEBUI_URL}")
    print("=" * 60)
    print("\n⚠️  IMPORTANTE:")
    print("1. Certifique-se que o Stable Diffusion WebUI está rodando")
    print("2. Inicie o WebUI com a flag --api:")
    print("   webui-user.bat --api --listen")
    print("=" * 60)
    print("\n🚀 Iniciando servidor Flask na porta 5000...\n")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
