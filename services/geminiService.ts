import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { DetectedItem, ProductMatch } from '../types';

const API_KEY = process.env.API_KEY || '';
const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

// Helper to clean JSON
const cleanJSON = (text: string) => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

export const analyzeRoomImage = async (base64Image: string): Promise<DetectedItem[]> => {
  if (!ai) {
    throw new Error("AI service is not configured. Please check your API key.");
  }

  const base64Data = base64Image.split(',')[1] || base64Image;

  const prompt = `
    Analyze this room image deeply to identify the main furniture and decor items (up to 8).
    For each item, provide a precise label, a visual description, and relevant tags (e.g. "modern", "wood", "scandinavian").
    
    Return a STRICT JSON array where each object has:
    - "id": a unique string (e.g. "item-1")
    - "label": short name of the item (e.g., "Mid-Century Armchair")
    - "description": brief visual description
    - "tags": array of strings (autotagging)
    - "box_2d": an array of 4 integers [ymin, xmin, ymax, xmax] representing the bounding box normalized to 0-1000 scale.
    - "confidence": number between 0 and 1.
    
    Do not include any explanation, just the JSON string.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', // Faster model for analysis
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
          { text: prompt }
        ]
      },
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, // Lower thinking level for speed
      }
    });

    const text = response.text || '[]';
    const items = JSON.parse(cleanJSON(text));

    if (!Array.isArray(items)) {
      throw new Error("Invalid response format from AI");
    }

    return items.map((item: any) => ({
      ...item,
      matches: [],
      hasFetchedMatches: false
    }));

  } catch (error: any) {
    console.error("Gemini analysis failed:", error);
    if (error.message?.includes('API_KEY_INVALID')) {
      throw new Error("Invalid API Key. Please check your settings.");
    }
    throw new Error(error.message || "Failed to analyze the room. Please try a different image.");
  }
};

export const findProductMatches = async (itemLabel: string, itemDescription: string): Promise<ProductMatch[]> => {
  if (!ai) return [];

  const prompt = `
    Find 3 real purchasable products for: "${itemLabel} - ${itemDescription}".
    Use Google Search to find current options available online. Focus on exact visual matches.
    
    For each product, also try to find 1-2 other retailers selling the same or very similar item to provide a price comparison.
    
    Return a STRICT JSON array of products with:
    - "id": unique string
    - "name": product title
    - "merchant": primary store name
    - "price": primary price (number)
    - "currency": "USD"
    - "productUrl": the primary product link
    - "imageUrl": a high-quality, direct image URL (e.g. ending in .jpg, .png). If you cannot find a direct image link, leave this empty.
    - "similarityScore": number between 0.8 and 0.99
    - "otherRetailers": (optional) array of objects with {"merchant": string, "price": number, "productUrl": string}
    
    Ensure the JSON is valid.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      }
    });

    const text = response.text || '[]';
    const matches = JSON.parse(cleanJSON(text));
    
    return Array.isArray(matches) ? matches : [];
  } catch (error) {
    console.error("Product search failed:", error);
    return [];
  }
};

export const editRoomImage = async (base64Image: string, promptText: string): Promise<string> => {
  if (!ai) throw new Error("API Key missing");
  const base64Data = base64Image.split(',')[1] || base64Image;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
          { text: promptText }
        ]
      }
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Edit image failed:", error);
    throw error;
  }
};
