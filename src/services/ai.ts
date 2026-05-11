import { GoogleGenAI, Type } from "@google/genai";
import { ExtractionResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function extractLore(text: string): Promise<ExtractionResult> {
  if (!text.trim()) return { characters: [], locations: [], relationships: [] };

  const prompt = `Analyze the following text snippet from a story and extract characters, locations, and their relationships. 
    Provide detailed descriptions and traits for each item found.
    
    Text:
    """
    ${text}
    """`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            characters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  description: { type: Type.STRING },
                  characteristics: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING } 
                  },
                  aliases: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING } 
                  }
                },
                required: ["name"]
              }
            },
            locations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  significance: { type: Type.STRING }
                },
                required: ["name"]
              }
            },
            relationships: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sourceName: { type: Type.STRING, description: "Name of the first character" },
                  targetName: { type: Type.STRING, description: "Name of the second character" },
                  type: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["sourceName", "targetName", "type"]
              }
            }
          }
        },
      },
    });

    if (!response.text) throw new Error("No response from Gemini");
    
    const rawResult = JSON.parse(response.text);
    
    // We'll need a way to map names to IDs later, for now we return the raw extraction
    return {
      characters: rawResult.characters || [],
      locations: rawResult.locations || [],
      relationships: (rawResult.relationships || []).map((r: any) => ({
        ...r,
        // Map sourceName/targetName to sourceId/targetId during the merge phase in the UI
      }))
    };
  } catch (error) {
    console.error("Extraction error:", error);
    return { characters: [], locations: [], relationships: [] };
  }
}
