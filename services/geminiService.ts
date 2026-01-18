
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateLoveNote(category: string): Promise<string> {
  const categoryPrompts: Record<string, string> = {
    romantic: "deeply romantic, soul-stirring, and affectionate. Focus on a partner-to-partner connection.",
    friendly: "warm, cheerful, and platonic. Focus on appreciation for a dear friend's presence.",
    supportive: "reassuring, steady, and empowering. Focus on being a rock during hard times.",
    motivation: "inspiring, energetic, and encouraging. Focus on overcoming challenges.",
    affection: "sweet, simple, and tender. Like a warm hug in text form."
  };

  const style = categoryPrompts[category] || categoryPrompts.affection;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, heartfelt ${style} message. 
      It should be under 20 words. 
      Use a tone that makes the recipient feel seen and cherished. 
      Avoid generic cliches; make it feel personal and genuine. 
      Do not use hashtags. One small emoji at the end is okay.`,
      config: {
        temperature: 0.85,
        topP: 0.9,
      }
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating note:", error);
    return "Just wanted to remind you that you are deeply cared for. ❤️";
  }
}
