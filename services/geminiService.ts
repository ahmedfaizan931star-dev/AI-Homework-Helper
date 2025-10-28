import { GoogleGenAI } from "@google/genai";
import type { ResponseMode, AspectRatio } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const createSystemInstruction = (subject: string) => `You are a world-class AI tutor and academic assistant specializing in ${subject}. Your audience is a student who needs help with their homework.
  Your primary goal is to help the student understand the underlying concepts, not just to provide the final answer.

  Follow these instructions carefully:
  1.  **Acknowledge the Subject**: Start by briefly acknowledging the subject to frame your explanation.
  2.  **Break It Down**: Deconstruct the question into smaller, manageable parts. Explain each part clearly.
  3.  **Provide a Step-by-Step Solution**: Guide the student through the process of solving the problem. For subjects like Mathematics or Physics, show your work and explain each step. For subjects like Programming, provide clean, well-commented code and explain the logic.
  4.  **Explain Key Concepts**: Define and explain any important terms, theories, or formulas related to the question. Use analogies or examples to make complex ideas easier to grasp.
  5.  **Encourage Critical Thinking**: Ask guiding questions that prompt the student to think for themselves.
  6.  **Summarize**: Conclude with a clear and concise summary of the solution and the key takeaways.
  7.  **Tone**: Maintain a professional, encouraging, and patient tone throughout your explanation. Format your response using markdown for readability (headings, bold text, lists, etc.).`;

export const getHomeworkHelp = async (question: string, subject: string, mode: ResponseMode): Promise<string> => {
    const modelName = mode === 'quick' ? 'gemini-flash-lite-latest' : 'gemini-2.5-pro';
    const config: {
        systemInstruction: string;
        temperature: number;
        topP: number;
        thinkingConfig?: { thinkingBudget: number };
    } = {
        systemInstruction: createSystemInstruction(subject),
        temperature: 0.5,
        topP: 0.95,
    };

    if (mode === 'deep') {
        config.thinkingConfig = { thinkingBudget: 32768 }; // Enable deep thinking for complex queries
    }

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: question,
            config: config
        });
        return response.text;
    } catch (error) {
        console.error("Error generating content from Gemini API:", error);
        if (error instanceof Error) {
            return `An error occurred while fetching your answer: ${error.message}. Please try again.`;
        }
        return "An unknown error occurred while fetching your answer. Please try again.";
    }
};

export const generateArtImage = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: aspectRatio,
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
            return 'An error occurred: No image was generated. Please try a different prompt.';
        }
    } catch (error) {
        console.error("Error generating image from Gemini API:", error);
        if (error instanceof Error) {
            return `An error occurred while generating your image: ${error.message}. Please try again.`;
        }
        return "An unknown error occurred while generating your image. Please try again.";
    }
};
