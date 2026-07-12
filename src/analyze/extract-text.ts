// src/analyze/extract-text.ts
import { PDFParse } from 'pdf-parse';
import * as mammoth from 'mammoth';

export async function extractTextFromFile(fileUrl: string, fileName: string): Promise<string> {
    const response = await fetch(fileUrl);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const isPdf = fileName.toLowerCase().endsWith('.pdf');
    const isDocx = fileName.toLowerCase().endsWith('.docx');

    if (isPdf) {
        const parser = new PDFParse({ data: new Uint8Array(buffer) });
        const result = await parser.getText();
        return result.text;
    }

    if (isDocx) {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
    }

    throw new Error('Unsupported file type — only PDF and DOCX are supported');
}