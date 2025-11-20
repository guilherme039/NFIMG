import { GoogleGenAI, Tool } from "@google/genai";
import { MODEL_NAMES } from "../constants";
import { ImageSize, SearchResult, SearchSource } from "../types";

// Helper to get AI instance with fresh key if needed
const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Performs a grounded search using Google Search tool
 */
export const performSearch = async (query: string): Promise<SearchResult> => {
  const ai = getAIClient();
  const model = MODEL_NAMES.SEARCH;
  
  const tools: Tool[] = [{ googleSearch: {} }];

  try {
    const response = await ai.models.generateContent({
      model,
      contents: query,
      config: {
        tools,
      },
    });

    const text = response.text || "No answer generated.";
    
    // Extract grounding chunks
    const sources: SearchSource[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            uri: chunk.web.uri,
            title: chunk.web.title,
          });
        }
      });
    }

    return { text, sources };
  } catch (error) {
    console.error("Search error:", error);
    throw error;
  }
};

/**
 * Edits an image using text prompt
 */
export const editImage = async (base64Image: string, prompt: string, mimeType: string = 'image/png'): Promise<string> => {
  const ai = getAIClient();
  const model = MODEL_NAMES.EDIT;

  // Prepare content parts
  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: mimeType,
    },
  };
  
  const textPart = {
    text: prompt,
  };

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: [imagePart, textPart] },
    });

    // Iterate through parts to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          const outputMimeType = part.inlineData.mimeType || 'image/png';
          return `data:${outputMimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image returned from the model.");
  } catch (error) {
    console.error("Edit Image error:", error);
    throw error;
  }
};

/**
 * Generates a high-quality image using Gemini 3 Pro Image Preview
 */
export const generateHighQualityImage = async (prompt: string, size: ImageSize): Promise<string> => {
  // Requirement: Check for API Key selection for this specific model
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      throw new Error("API_KEY_REQUIRED");
    }
  }

  // Always create a fresh client instance to pick up the potentially newly selected key
  const ai = getAIClient();
  const model = MODEL_NAMES.GENERATE;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          imageSize: size,
          // Removed 'count' as it's not a valid property for generateContent imageConfig
        }
      }
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          const outputMimeType = part.inlineData.mimeType || 'image/png';
          return `data:${outputMimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated.");

  } catch (error) {
    console.error("Generate Image error:", error);
    throw error;
  }
};