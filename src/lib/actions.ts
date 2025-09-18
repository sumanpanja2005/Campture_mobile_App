
'use server';

import { generateImageDescription } from "@/ai/flows/generate-image-description";

export async function generateSceneDescription(photoDataUri: string): Promise<string> {
    try {
        if (!photoDataUri) {
            throw new Error("Image data is missing.");
        }
        const result = await generateImageDescription({ photoDataUri });
        return result.description;
    } catch (error) {
        console.error("Error generating image description:", error);
        throw new Error("Failed to generate description. Please try again.");
    }
}
