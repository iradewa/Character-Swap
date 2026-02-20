import { GoogleGenAI } from "@google/genai";
import { CharacterPosition, CharacterGender } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getMimeType = (base64: string): string | null => {
    const match = base64.match(/^data:(image\/[a-zA-Z]+);base64,/);
    return match ? match[1] : 'image/jpeg'; // default to jpeg if not found
};

const cleanBase64 = (base64: string): string => {
    return base64.replace(/^data:image\/[a-zA-Z]+;base64,/, '');
};

export const getSwapPrompt = (
    position: CharacterPosition,
    targetGender: CharacterGender,
    referenceGender: CharacterGender,
    additionalPrompt?: string
): string => {
    let prompt = `ganti ${targetGender} sebelah ${position} dengan ${referenceGender} pada foto referensi. Pastikan ${referenceGender} pengganti sama dengan ${referenceGender} pada foto referensi. Pertahankan pose. Color tone dan pencahayaan menyesuaikan dengan lingkungan sehingga terlihat menyatu dan terlihat natural dan asli.`;
    
    if (additionalPrompt && additionalPrompt.trim().length > 0) {
        prompt += `\n\nInstruksi tambahan: ${additionalPrompt.trim()}`;
    }
    
    return prompt;
};

export const swapCharacters = async (
    mainImage: string,
    referenceImage: string,
    position: CharacterPosition,
    targetGender: CharacterGender,
    referenceGender: CharacterGender,
    additionalPrompt?: string
): Promise<string> => {
    try {
        const mainImageMimeType = getMimeType(mainImage);
        const referenceImageMimeType = getMimeType(referenceImage);

        if (!mainImageMimeType || !referenceImageMimeType) {
            throw new Error("Could not determine image MIME type.");
        }

        const mainImagePart = {
            inlineData: {
                data: cleanBase64(mainImage),
                mimeType: mainImageMimeType,
            },
        };

        const referenceImagePart = {
            inlineData: {
                data: cleanBase64(referenceImage),
                mimeType: referenceImageMimeType,
            },
        };

        const textPart = {
            text: getSwapPrompt(position, targetGender, referenceGender, additionalPrompt),
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [mainImagePart, referenceImagePart, textPart],
            }
        });
        
        const candidate = response.candidates?.[0];
        
        if (!candidate) {
            throw new Error("Gemini API tidak memberikan kandidat jawaban. Coba lagi.");
        }

        if (candidate.finishReason === 'SAFETY') {
            throw new Error("Proses diblokir oleh filter keamanan (Safety Filters). Pastikan gambar yang diunggah mematuhi kebijakan.");
        }

        if (!candidate.content || !candidate.content.parts) {
            throw new Error("Struktur respons API tidak valid (content/parts kosong).");
        }

        for (const part of candidate.content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return `data:${mimeType};base64,${base64ImageBytes}`;
            }
        }

        throw new Error("Tidak ada gambar yang dihasilkan oleh AI. Coba sesuaikan instruksi tambahan.");

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`Gagal mengganti karakter: ${error.message}`);
        }
        throw new Error("Terjadi kesalahan yang tidak diketahui saat menghubungi Gemini API.");
    }
};