// src/analyze/analyze.controller.ts
import { Body, Controller, Post, UseGuards, Req } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { extractTextFromFile } from './extract-text';
import { GeminiService } from './gemini.service';

interface AnalyzeRequestBody {
    fileUrl: string;
    fileName: string;
    jobDescription?: string;
}

@Controller('analyze')
export class AnalyzeController {
    constructor(private geminiService: GeminiService) { }

    @Post()
    @UseGuards(FirebaseAuthGuard)
    async analyze(@Body() body: AnalyzeRequestBody, @Req() req: any) {
        const { fileUrl, fileName, jobDescription } = body;

        const resumeText = await extractTextFromFile(fileUrl, fileName);

        if (resumeText.trim().length < 50) {
            throw new Error('Could not extract meaningful text from this file');
        }

        const analysis = await this.geminiService.scoreResume(resumeText, jobDescription);

        return {
            uid: req.user.uid, // from the Guard — proves whose request this was
            fileName,
            ...analysis,
        };
    }
}