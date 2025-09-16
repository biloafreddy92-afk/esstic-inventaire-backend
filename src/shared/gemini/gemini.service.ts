import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private ai: GoogleGenAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('API_KEY');
    if (!apiKey) {
      this.logger.error('Gemini API key is not configured.');
      throw new Error('API_KEY environment variable not set.');
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateProductDescription(
    name: string,
    sku: string,
    characteristics: { key: string; value: string }[],
  ): Promise<string> {
    const charString = characteristics.map(c => `${c.key}: ${c.value}`).join(', ');
    const prompt = `Génère une description de produit courte et attrayante en français pour le produit suivant. La description ne doit pas dépasser 2 phrases.
- Nom du produit: ${name}
- SKU: ${sku}
- Caractéristiques: ${charString}`;

    try {
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      this.logger.error('Error generating description with Gemini:', error);
      throw new Error('Failed to generate description with AI.');
    }
  }
}
