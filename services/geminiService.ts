import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DailyContent, GroundingSource } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    daily_summary: {
      type: Type.STRING,
      description: "A short bullet-point summary of today's positive Ford/Lincoln info."
    },
    email_subject: {
      type: Type.STRING,
      description: "Clear subject line for the email."
    },
    email_body: {
      type: Type.STRING,
      description: "Full email text body."
    },
    linkedin_post: {
      type: Type.STRING,
      description: "Full LinkedIn post text with hashtags."
    }
  },
  required: ["daily_summary", "email_subject", "email_body", "linkedin_post"]
};

export const generateDailyContent = async (): Promise<{ content: DailyContent, sources: GroundingSource[] }> => {
  try {
    // Step 1: Search for recent information
    // We cannot use responseSchema with googleSearch, so we do this in two passes.
    // Pass 1: Gather Intelligence
    const searchPrompt = `
      Find recent, positive, and helpful information about Ford and Lincoln vehicles from the last 30 days.
      Focus on:
      - New model highlights (e.g., F-150, Explorer, Mustang Mach-E, Bronco, Lincoln Navigator, Nautilus).
      - Safety ratings or awards.
      - Technology features (BlueCruise, SYNC 4, comfort).
      - Reliability or ownership benefits.
      - Good news or reputation-building info.
    `;

    const searchResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const searchDataText = searchResponse.text;
    const sources: GroundingSource[] = searchResponse.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => chunk.web)
      .filter((web: any) => web && web.uri && web.title) || [];

    // Step 2: Generate Structured Content based on search results
    const generationPrompt = `
      You are a personal assistant helping De'Andre, a new car salesman at LB Smith Ford in Camp Hill, Pennsylvania.
      De'Andre is friendly, honest, and wants to help people find the right vehicle without pressure.

      Using the following search results about Ford and Lincoln, create the daily content he needs.

      SEARCH RESULTS:
      ${searchDataText}

      INSTRUCTIONS:
      1. Create a "daily_summary": Short bullet-point summary of the positive info found.
      2. Create an "email_subject": Clear subject line mentioning Ford or Lincoln.
      3. Create an "email_body":
         - Start with a positive insight from the search results.
         - Explain benefits (safety, comfort, tech).
         - Add a line inviting people to visit LB Smith Ford or contact De'Andre.
         - Tone: Professional, friendly, confident. No AI mention.
      4. Create a "linkedin_post":
         - Start with a hook.
         - Share a key benefit/fact from the results.
         - Connect it to why they should work with De'Andre personally.
         - End with a light call to action ("Message me" or "Stop by LB Smith Ford in Camp Hill and ask for De'Andre").
         - Add 3-6 hashtags (#Ford, #Lincoln, #CampHill, #Harrisburg, etc).

      Output strictly in JSON.
    `;

    const generationResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: generationPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const jsonText = generationResponse.text;
    if (!jsonText) {
      throw new Error("Failed to generate JSON content");
    }

    const content = JSON.parse(jsonText) as DailyContent;
    return { content, sources };

  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
};
