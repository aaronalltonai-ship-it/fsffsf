import { GoogleGenAI, Modality } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not defined");
}

const ai = new GoogleGenAI({ apiKey });

export interface VisualCard {
  id: string;
  text: string;
  imageUrl: string;
  timestamp: number;
  buttons?: string[];
}

/**
 * Advanced Visual Generation Logic
 * Follows the "Question-to-Image Rule System" for autistic children.
 */
// ... (Keep other parts of the file the same)

export async function generateVisualCards(text: string): Promise<{ text: string, imageUrl: string }[]> {
  const analyzerPrompt = `
    Analyze the following text and determine if it's a statement or a question for a non-verbal child.
    Text: "${text}"

    If it's a STATEMENT:
    Return a list with 1 item describing a clear, realistic, and highly descriptive photo-style illustration of the action.

    If it's a QUESTION:
    Break it into 3 visual layers as per these rules:
    Layer 1 (Signal): A person facing the viewer with a giant question mark in a speech bubble.
    Layer 2 (Topic): Simple icons/visuals representing the subject (e.g. if text is "How was your day?", show a timeline).
    Layer 3 (Response): Visual response options (Yes/No buttons, emotion row, choice grid, body map, or category icons).

    Return the result as a JSON array of objects with "prompt", "caption", and "buttons" fields.
    "buttons" should be an optional array of strings for suggested response options.
    Example for "How was your day?":
    [
      {"prompt": "A friendly person facing forward with a large question mark in a bright speech bubble, clear AAC style.", "caption": "Question"},
      {"prompt": "A simple visual timeline for a child: school building, playing with toys, and a cozy house at the end.", "caption": "Your Day"},
      {"prompt": "A row of five clear emotion faces (happy, neutral, sad, tired, angry) for a child to choose from.", "caption": "How did it feel?", "buttons": ["Happy", "Neutral", "Sad", "Tired", "Angry"]}
    ]

    Rules:
    - Respond ONLY with the JSON array.
    - Prompts must be descriptive, child-friendly, realistic, bright, and high-context.
    - No text inside the actual images.
  `;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: analyzerPrompt
    });
    
    const analysisText = result.text;
    if (!analysisText) throw new Error("No analysis result");

    const cleanJson = analysisText.replace(/```json|```/g, "").trim();
    const plans: { prompt: string, caption: string, buttons?: string[] }[] = JSON.parse(cleanJson);

    const cards: { text: string, imageUrl: string, buttons?: string[] }[] = [];

    // Generate images for each plan
    for (const plan of plans) {
      const imageUrl = await generateImageFromPrompt(plan.prompt);
      if (imageUrl) {
        cards.push({ text: plan.caption, imageUrl, buttons: plan.buttons });
      }
    }

    return cards;
  } catch (error) {
    console.error("Advanced generation failed, falling back:", error);
    const fallbackUrl = await generateVisualForText(text);
    return fallbackUrl ? [{ text, imageUrl: fallbackUrl }] : [];
  }
}

async function generateImageFromPrompt(prompt: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: [{ text: prompt }],
      config: { imageConfig: { aspectRatio: "1:1" } },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation error:", error);
    return null;
  }
}

/**
 * Generates an image based on transcribed text. (Keep for simple fallback or direct use)
 */
export async function generateVisualForText(text: string): Promise<string | null> {
  const trimmedText = text.trim();
  const isQuestion = trimmedText.endsWith('?') || 
                    /^(who|what|where|when|why|how|can|do|did|does|is|are|will|should)/i.test(trimmedText);

  let prompt = "";
  if (isQuestion) {
    prompt = `A "visual invitation to respond" for a non-verbal child. The question is: "${trimmedText}".
    The image must show:
    1. A friendly adult facing the child with a giant question mark in a speech bubble.
    2. Large, clear icons in the center representing the subject of the question.
    3. A row of response options at the bottom (like Yes/No buttons, or emotion faces 🙂, 😐, 😢, or category icons) to guide the child's answer.
    Style: Realistic, bright, high-context, recognizable, child-friendly, no text.`;
  } else {
    prompt = `A clear, realistic, and highly descriptive photo-style illustration of: "${trimmedText}". 
    Show the person clearly performing the action in a relatable, high-context setting. 
    If the action is "going to the movies", show the person sitting in a theater seat watching a large glowing screen with popcorn.
    The image must be bright, realistic, and instantly recognizable for a child. 
    High-quality textures, child-friendly but realistic. No text.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: [
        {
          text: prompt,
        },
      ],
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation error:", error);
    return null;
  }
}

/**
 * Generates speech for a given text. Returns raw base64 PCM data.
 */
export async function generateSpeech(text: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // Cheerful child-like voice
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error: any) {
    console.error("Speech generation error:", error);
    if (error?.status === 429 || error?.message?.includes('429')) {
      throw new Error("QUOTA_EXCEEDED");
    }
    return null;
  }
}

/**
 * Helper to play raw PCM audio from Gemini TTS.
 * Gemini TTS returns linear PCM at 24kHz.
 */
export async function playPCM(base64Audio: string) {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  
  // Convert base64 to ArrayBuffer
  const binaryString = window.atob(base64Audio);
  const len = binaryString.length;
  const bytes = new Int16Array(len / 2);
  for (let i = 0; i < len; i += 2) {
    // Combine two bytes into a 16-bit signed integer (Little Endian)
    bytes[i / 2] = (binaryString.charCodeAt(i + 1) << 8) | binaryString.charCodeAt(i);
  }

  // Convert Int16 to Float32 for Web Audio API
  const float32Data = new Float32Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    float32Data[i] = bytes[i] / 32768;
  }

  const buffer = audioContext.createBuffer(1, float32Data.length, 24000);
  buffer.copyToChannel(float32Data, 0);

  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext.destination);
  
  return new Promise<void>((resolve) => {
    source.onended = () => {
      audioContext.close();
      resolve();
    };
    source.start();
  });
}
