import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CascadeResponse, NodeType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const cascadeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A brief executive summary of the cascading analysis.",
    },
    nodes: {
      type: Type.ARRAY,
      description: "A flat list of nodes representing the tree of thought. The root node must have parentId as null.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Unique ID for the node (e.g., 'root', '1', '1.1')" },
          parentId: { type: Type.STRING, description: "ID of the parent node. Null for the root node.", nullable: true },
          type: { 
            type: Type.STRING, 
            enum: [NodeType.ROOT, NodeType.IMPLICATION, NodeType.SCENARIO, NodeType.PREDICTION],
            description: "The type of the node."
          },
          content: { type: Type.STRING, description: "The assertion, fact, or prediction text." },
          confidence: { type: Type.NUMBER, description: "Confidence score from 0.0 to 1.0" },
          impactScore: { type: Type.NUMBER, description: "Market impact score from -10 (Crash) to 10 (Boom)." },
          timeframe: { type: Type.STRING, description: "Estimated timeframe (e.g., 'Immediate', '1 Week', '6 Months')." },
          sector: { type: Type.STRING, description: "Affected market sector (e.g., 'Tech', 'Energy', 'Crypto', 'General')." }
        },
        required: ["id", "type", "content", "confidence", "impactScore", "timeframe", "sector"],
      },
    },
  },
  required: ["nodes", "summary"],
};

export const generateCascadeAnalysis = async (input: string): Promise<CascadeResponse> => {
  const modelId = "gemini-2.5-flash"; // Using flash for speed and complex JSON structure adherence

  const prompt = `
    You are 'Cognitive Cascade', an autonomous market intelligence engine.
    
    Your task:
    1. Take the provided input stimulus (a news snippet, a rumor, a data point).
    2. Without looking up live external data, hallucinate a strictly logical, internal causal chain.
    3. Expand this single point into a tree of consequences.
    
    Structure the analysis as follows:
    - Root: The parsed input.
    - Level 1 (Implication): Immediate first-order effects.
    - Level 2 (Scenario): Divergent possibilities (Bull case, Bear case, Chaos case) derived from implications.
    - Level 3 (Prediction): Concrete, specific assertations about the future based on the scenarios.
    
    Assign confidence scores (0-1) and market impact scores (-10 to 10) purely based on internal logic consistency.
    
    Input Stimulus: "${input}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: cascadeSchema,
        temperature: 0.7, // Allow for some creative analytical leaps
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as CascadeResponse;
    } else {
      throw new Error("No response text received from Gemini.");
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};