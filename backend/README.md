# Backend - Gerador NSFW Anime

API REST em Python/Flask que se conecta ao Stable Diffusion WebUI para gerar imagens NSFW estilo anime.

## 📋 Pré-requisitos

1. **Stable Diffusion WebUI (AUTOMATIC1111)** instalado
2. **Modelo NSFW** baixado (Pony Diffusion V6 XL recomendado)
3. **Python 3.10+**
4. **GPU NVIDIA com 6GB+ VRAM**

## 🚀 Instalação

### 1. Instalar Stable Diffusion WebUI

Se ainda não tem instalado:

```bash
# Clone o repositório
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui.git
cd stable-diffusion-webui

# Execute o instalador (Windows)
webui-user.bat
```

### 2. Baixar Modelo NSFW

Baixe um dos modelos recomendados:

- **Pony Diffusion V6 XL**: https://civitai.com/models/257749
- **AnimagineXL 3.1**: https://civitai.com/models/260267
- **Counterfeit V3**: https://civitai.com/models/4468

Coloque o arquivo `.safetensors` em:
```
stable-diffusion-webui/models/Stable-diffusion/
```

### 3. Configurar WebUI para API

Edite `webui-user.bat` e adicione a flag `--api`:

```batch
set COMMANDLINE_ARGS=--api --listen
```

### 4. Instalar dependências Python

```bash
cd backend
pip install -r requirements.txt
```

## ▶️ Como Usar

### 1. Inicie o Stable Diffusion WebUI

```bash
cd stable-diffusion-webui
webui-user.bat
```

Aguarde até ver a mensagem:
```
Running on local URL:  http://127.0.0.1:7860
```

### 2. Inicie a API Python

Em outro terminal:

```bash
cd backend
python gerar_nsfw_api.py
```

A API estará disponível em: `http://localhost:5000`

### 3. Teste a API

```bash
# Verificar saúde
curl http://localhost:5000/api/health

# Listar personagens
curl http://localhost:5000/api/personagens

# Gerar imagem
curl -X POST http://localhost:5000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "personagem": "Bella",
    "estilo": "realista",
    "pose": "frontal",
    "detalhes": "explicito",
    "qualidade": "ultra"
  }'
```

## 🎨 Personagens Disponíveis

- **Bella**: Morena, cabelo longo, olhos verdes
- **Ju**: Loira, siliconada, bunda grande
- **Mah**: Mulata, cacheada, tatuada
- **Custom**: Crie seu próprio personagem

## ⚙️ Parâmetros de Geração

| Parâmetro | Padrão | Descrição |
|-----------|--------|-----------|
| `steps` | 30 | Número de passos (20-50) |
| `cfg_scale` | 7 | Escala CFG (5-15) |
| `width` | 1024 | Largura da imagem |
| `height` | 1536 | Altura da imagem |
| `sampler` | DPM++ 2M Karras | Algoritmo de sampling |
| `seed` | -1 | Seed aleatória (-1) ou fixa |

## 📁 Estrutura

```
backend/
├── gerar_nsfw_api.py       # API Flask principal
├── prompts_nsfw.json       # Configurações de prompts
├── requirements.txt        # Dependências Python
├── saida_nsfw/            # Imagens geradas
└── README.md              # Este arquivo
```

## 🔧 Troubleshooting

### API não conecta ao WebUI

- Verifique se o WebUI está rodando em `http://127.0.0.1:7860`
- Certifique-se que iniciou com a flag `--api`
- Teste acessar `http://127.0.0.1:7860` no navegador

### Imagens com baixa qualidade

- Aumente `steps` para 40-50
- Ajuste `cfg_scale` para 8-10
- Use modelo Pony Diffusion V6 XL
- Verifique se o modelo está carregado corretamente

### Erro de memória (CUDA out of memory)

- Reduza `width` e `height` (ex: 768x1024)
- Feche outros programas que usam GPU
- Adicione `--medvram` ou `--lowvram` ao WebUI

## 🌐 Endpoints da API

- `GET /api/health` - Status da API e modelos disponíveis
- `GET /api/personagens` - Lista personagens pré-configurados
- `GET /api/configuracoes` - Todas as configurações disponíveis
- `POST /api/generate` - Gera uma imagem
- `GET /api/images` - Lista imagens geradas
- `GET /api/images/<filename>` - Baixa uma imagem específica
