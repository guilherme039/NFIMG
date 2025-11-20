export enum ImageSize {
  Size1K = "1K",
  Size2K = "2K",
  Size4K = "4K"
}

export interface SearchSource {
  uri: string;
  title: string;
}

export interface SearchResult {
  text: string;
  sources: SearchSource[];
}

export enum AppMode {
  GENERATE = 'generate',
  EDIT = 'edit',
  SEARCH = 'search',
  NSFW = 'nsfw'
}

export enum NSFWStyle {
  REALISTA = 'realista',
  ANIME_CLASSICO = 'anime_classico',
  HENTAI = 'hentai'
}

export enum NSFWPose {
  FRONTAL = 'frontal',
  DOGGY = 'doggy',
  SENTADA = 'sentada',
  PE = 'pe'
}

export enum NSFWDetails {
  EXPLICITO = 'explicito',
  AHEGAO = 'ahegao',
  SUAVE = 'suave'
}

export enum NSFWQuality {
  ULTRA = 'ultra',
  ALTA = 'alta',
  MEDIA = 'media'
}

// Extend Window interface for AI Studio key selection
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}
