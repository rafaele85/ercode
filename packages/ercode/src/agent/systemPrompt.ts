import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROMPT_PATH = join(__dirname, '../../prompts/systemPrompt.txt');

export const buildSystemPrompt = (projectRoot: string) => {
    const template = readFileSync(PROMPT_PATH, 'utf-8');
    return template.replace(/\{\{projectRoot}}/g, projectRoot);
};