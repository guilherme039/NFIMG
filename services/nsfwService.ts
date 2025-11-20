/**
 * Serviço para geração de imagens NSFW usando API local do Stable Diffusion
 */

const API_BASE_URL = 'http://localhost:5000/api';

export interface NSFWGenerationParams {
    personagem: string;
    prompt_custom?: string;
    estilo: 'realista' | 'anime_classico' | 'hentai';
    pose: 'frontal' | 'doggy' | 'sentada' | 'pe';
    detalhes: 'explicito' | 'ahegao' | 'suave';
    qualidade: 'ultra' | 'alta' | 'media';
    width?: number;
    height?: number;
    steps?: number;
    cfg_scale?: number;
    sampler?: string;
    seed?: number;
    model?: string;
}

export interface CharacterPreset {
    nome: string;
    descricao: string;
    prompt_base: string;
}

export interface GenerationResult {
    success: boolean;
    image?: string;
    filename?: string;
    prompt?: string;
    seed?: number;
    error?: string;
}

export interface APIHealth {
    status: string;
    sd_webui_connected: boolean;
    models_available?: number;
    models?: string[];
    message?: string;
}

export interface PromptsConfig {
    personagens: CharacterPreset[];
    estilos: Record<string, string>;
    poses: Record<string, string>;
    detalhes_nsfw: Record<string, string>;
    qualidade: Record<string, string>;
    negative_prompt: string;
}

/**
 * Verifica se a API está funcionando
 */
export const checkAPIHealth = async (): Promise<APIHealth> => {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) {
            throw new Error('API não está respondendo');
        }
        return await response.json();
    } catch (error) {
        console.error('Erro ao verificar saúde da API:', error);
        throw new Error('Não foi possível conectar à API. Certifique-se que o backend Python está rodando.');
    }
};

/**
 * Obtém lista de personagens disponíveis
 */
export const getCharacters = async (): Promise<CharacterPreset[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/personagens`);
        if (!response.ok) {
            throw new Error('Erro ao buscar personagens');
        }
        return await response.json();
    } catch (error) {
        console.error('Erro ao buscar personagens:', error);
        throw error;
    }
};

/**
 * Obtém todas as configurações disponíveis
 */
export const getConfigurations = async (): Promise<PromptsConfig> => {
    try {
        const response = await fetch(`${API_BASE_URL}/configuracoes`);
        if (!response.ok) {
            throw new Error('Erro ao buscar configurações');
        }
        return await response.json();
    } catch (error) {
        console.error('Erro ao buscar configurações:', error);
        throw error;
    }
};

/**
 * Gera uma imagem NSFW
 */
export const generateNSFWImage = async (params: NSFWGenerationParams): Promise<GenerationResult> => {
    try {
        const response = await fetch(`${API_BASE_URL}/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(params),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Erro ao gerar imagem');
        }

        return result;
    } catch (error: any) {
        console.error('Erro ao gerar imagem:', error);
        return {
            success: false,
            error: error.message || 'Erro desconhecido ao gerar imagem',
        };
    }
};

/**
 * Lista todas as imagens geradas
 */
export const listGeneratedImages = async (): Promise<any[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/images`);
        if (!response.ok) {
            throw new Error('Erro ao listar imagens');
        }
        return await response.json();
    } catch (error) {
        console.error('Erro ao listar imagens:', error);
        throw error;
    }
};

/**
 * Obtém URL de uma imagem específica
 */
export const getImageURL = (filename: string): string => {
    return `${API_BASE_URL}/images/${filename}`;
};
