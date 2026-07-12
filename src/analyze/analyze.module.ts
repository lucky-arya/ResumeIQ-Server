// src/analyze/analyze.module.ts
import { Module } from '@nestjs/common';
import { AnalyzeController } from './analyze.controller';
import { GeminiService } from './gemini.service';

@Module({
    controllers: [AnalyzeController],
    providers: [GeminiService],
})
export class AnalyzeModule { }