# 🔥 Gerador de Imagens NSFW Anime

Sistema completo para geração de imagens NSFW estilo anime usando Stable Diffusion WebUI + React/TypeScript.

## 📦 O que foi criado

### Backend Python (`/backend`)
- **API REST Flask** que se conecta ao Stable Diffusion WebUI
- **Configurações de prompts** otimizados para NSFW anime
- **3 personagens pré-configurados** (Bella, Ju, Mah) + modo Custom
- **Endpoints completos** para geração, listagem e download de imagens

### Frontend React/TypeScript
- **Componente NSFWGenerator** - Interface completa de geração
- **CharacterSelector** - Seletor visual de personagens
- **Serviço nsfwService** - Comunicação com API Python
- **Tipos TypeScript** - Enums para estilos, poses, detalhes e qualidade
- **Integração no App** - Nova aba "NSFW Anime"

## 🚀 Como Usar

### 1️⃣ Preparar Stable Diffusion WebUI

Se ainda não tem instalado:

```bash
# Clone o repositório
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui.git
cd stable-diffusion-webui

# Execute o instalador (Windows)
webui-user.bat
```

**Importante**: Edite `webui-user.bat` e adicione a flag `--api`:

```batch
set COMMANDLINE_ARGS=--api --listen
```

### 2️⃣ Baixar Modelo NSFW

Baixe **Pony Diffusion V6 XL** (recomendado):
- Link: https://civitai.com/models/257749
- Coloque o arquivo `.safetensors` em: `stable-diffusion-webui/models/Stable-diffusion/`

### 3️⃣ Instalar Dependências Python

```bash
cd backend
pip install -r requirements.txt
```

### 4️⃣ Iniciar o Sistema

**Terminal 1** - Stable Diffusion WebUI:
```bash
cd stable-diffusion-webui
webui-user.bat
```

Aguarde até ver: `Running on local URL: http://127.0.0.1:7860`

**Terminal 2** - API Python:
```bash
cd backend
python gerar_nsfw_api.py
```

API rodando em: `http://localhost:5000`

**Terminal 3** - Frontend React:
```bash
npm run dev
```

### 5️⃣ Usar a Interface

1. Abra o navegador em `http://localhost:5173` (ou porta do Vite)
2. Clique na aba **"NSFW Anime"**
3. Selecione um personagem (Bella, Ju, Mah ou Custom)
4. Escolha estilo, pose, detalhes e qualidade
5. Clique em **"Gerar Imagem NSFW"**
6. Aguarde 30-60 segundos
7. Download da imagem gerada!

## 🎨 Personagens Disponíveis

| Personagem | Descrição |
|------------|-----------|
| **Bella** | Morena, cabelo longo, olhos verdes, seios médios |
| **Ju** | Loira, siliconada, bunda gigante |
| **Mah** | Mulata, cacheada, tatuada, pele bronzeada |
| **Custom** | Crie seu próprio personagem |

## ⚙️ Configurações

### Estilos
- **Realista**: Ultra realista anime art, 8k
- **Anime Clássico**: Cel shaded, cores vibrantes
- **Hentai**: Estilo hentai explícito

### Poses
- **Frontal**: Deitada de frente, pernas abertas
- **Doggy**: De quatro, olhando para trás
- **Sentada**: Sentada com pernas abertas
- **Pé**: Em pé, corpo inteiro

### Detalhes
- **Explícito**: Genitália detalhada, completamente explícito
- **Ahegao**: Expressão ahegao, língua para fora
- **Suave**: Nudez suave, menos explícito

### Qualidade
- **Ultra**: 8k, ray tracing, máxima qualidade
- **Alta**: Altamente detalhado, boa iluminação
- **Média**: Qualidade padrão

## 🔧 Parâmetros Avançados

- **Steps** (20-50): Mais steps = melhor qualidade, mais lento
- **CFG Scale** (5-15): Controle de aderência ao prompt
- **Seed**: Use -1 para aleatório, ou fixe um número para reproduzir

## 📁 Estrutura de Arquivos

```
backend/
├── gerar_nsfw_api.py       # API Flask
├── prompts_nsfw.json       # Configurações de prompts
├── requirements.txt        # Dependências Python
├── saida_nsfw/            # Imagens geradas
└── README.md

components/
├── NSFWGenerator.tsx       # Componente principal
└── CharacterSelector.tsx   # Seletor de personagens

services/
└── nsfwService.ts         # Serviço de API

types.ts                   # Tipos TypeScript
```

## 🐛 Troubleshooting

### API não conecta
- Verifique se o WebUI está rodando em `http://127.0.0.1:7860`
- Certifique-se que iniciou com `--api`
- Teste acessando o WebUI no navegador

### Imagens com baixa qualidade
- Use modelo Pony Diffusion V6 XL
- Aumente Steps para 40-50
- Ajuste CFG Scale para 8-10

### Erro de memória (CUDA out of memory)
- Reduza resolução (768x1024)
- Adicione `--medvram` ao WebUI
- Feche outros programas que usam GPU

### Frontend não conecta ao backend
- Verifique se a API Python está rodando na porta 5000
- Confira o console do navegador para erros de CORS
- Teste o endpoint: `http://localhost:5000/api/health`

## 🎯 Próximos Passos

Você pode melhorar o sistema:
- Adicionar mais personagens em `prompts_nsfw.json`
- Criar galeria de imagens geradas
- Implementar upscaling de imagens
- Adicionar suporte para img2img
- Salvar configurações favoritas

## ⚠️ Avisos Importantes

- Este sistema gera conteúdo NSFW explícito
- Use apenas modelos apropriados (Pony Diffusion, etc)
- Requer GPU NVIDIA com 6GB+ VRAM
- As imagens são salvas localmente em `backend/saida_nsfw/`
