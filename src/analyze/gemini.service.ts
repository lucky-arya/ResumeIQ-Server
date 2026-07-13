// src/analyze/gemini.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface AnalysisResult {
    overallScore: number;
    breakdown: {
        content: number;
        ats: number;
        keywords: number;
        formatting: number;
    };
    tips: { icon: string; text: string }[];
}

@Injectable()
export class GeminiService {
    private genAI: GoogleGenerativeAI;

    constructor(private configService: ConfigService) {
        this.genAI = new GoogleGenerativeAI(this.configService.get('GEMINI_API_KEY')!);
    }

    async scoreResume(resumeText: string, jobDescription?: string): Promise<AnalysisResult> {
        const model = this.genAI.getGenerativeModel({
            model: 'gemini-3.1-flash-lite',
            generationConfig: { responseMimeType: 'application/json' },
        });

        const prompt = this.buildPrompt(resumeText, jobDescription);
        const result = await model.generateContent(prompt);
        const rawText = result.response.text();

        let parsed: AnalysisResult;
        try {
            parsed = JSON.parse(rawText);
        } catch {
            throw new Error('Gemini returned malformed JSON');
        }

        return this.clampScores(parsed);
    }

    private buildPrompt(resumeText: string, jobDescription?: string): string {
        return `
You are an expert resume reviewer and ATS (Applicant Tracking System) specialist.

Analyze the following resume and return ONLY valid JSON matching this exact shape:

{
  "overallScore": <number 0-100>,
  "breakdown": {
    "content": <number 0-100, quality of bullet points, achievements, action verbs>,
    "ats": <number 0-100, how well it would parse through an ATS system>,
    "keywords": <number 0-100, relevant industry/role keywords present>,
    "formatting": <number 0-100, structure, consistency, readability>
  },
  "tips": [
    { "icon": "bulb", "text": "<specific, actionable tip>" },
    { "icon": "key", "text": "<specific, actionable tip>" },
    { "icon": "check", "text": "<a genuine strength to acknowledge>" }
  ]
}

For the "icon" field, use exactly:
- "bulb" for actionable tips or areas of improvement
- "key" for tips related to keywords, skills, or job alignment
- "check" for strengths or achievements

Give exactly 3-5 tips. Be specific and reference actual content from the resume, not generic advice.

${jobDescription ? `The candidate is targeting this job description:\n${jobDescription}\n\nWeight "keywords" and "ats" scores based on alignment with this specific job.` : 'No specific job description was provided — score generally for the resume\'s apparent field.'}

Resume text:
"""
${resumeText}
"""
`.trim();
    }

    // Gemini usually respects the 0-100 range, but never trust an LLM's math blindly —
    // a malformed score here would silently corrupt what the user sees on Home/Results
    private clampScores(result: AnalysisResult): AnalysisResult {
        const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
        return {
            overallScore: clamp(result.overallScore),
            breakdown: {
                content: clamp(result.breakdown.content),
                ats: clamp(result.breakdown.ats),
                keywords: clamp(result.breakdown.keywords),
                formatting: clamp(result.breakdown.formatting),
            },
            tips: result.tips.slice(0, 5),
        };
    }
}