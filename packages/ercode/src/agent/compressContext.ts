import fs from 'fs';
import path from 'path';
import { Message, streamCompletion } from '../llm/client.js';
import { listFiles } from '../tools/listFiles.js';
import {log} from "../utils/logger.js";

const MAX_MESSAGES = 50;
const KEEP_RECENT = 4;

const loadPrompt = (name: string, vars: Record<string, string> = {}): string => {
    const promptPath = path.resolve(import.meta.dirname, '../../prompts', `${name}.txt`);
    let content = fs.readFileSync(promptPath, 'utf-8');

    for (const [key, value] of Object.entries(vars)) {
        content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }

    return content;
};

export const shouldCompress = (messages: Message[]): boolean => {
    return messages.length > MAX_MESSAGES;
};

export const compressContext = async (
    messages: Message[],
    originalSystemPrompt: string
): Promise<Message[]> => {
    if (!shouldCompress(messages)) {
        return messages;
    }

    log('--- COMPRESSING CONTEXT ---');
    log(`Messages before: ${messages.length}`);

    const oldMessages = messages.slice(0, -KEEP_RECENT);
    const recentMessages = messages.slice(-KEEP_RECENT);

    const summary = await generateSummary(oldMessages);
    const projectState = getProjectState();

    const compressedContext = loadPrompt('compressed-context', {
        summary,
        projectState
    });

    const compressedSystemPrompt = `${originalSystemPrompt}

${compressedContext}`;

    const newSystemMessage: Message = {
        role: 'system',
        content: compressedSystemPrompt
    };

    const filteredRecent = recentMessages.filter(m => m.role !== 'system');

    log(`Messages after: ${filteredRecent.length + 1}`);
    log('Summary:', summary);

    return [newSystemMessage, ...filteredRecent];
};

const getProjectState = (): string => {
    const result = listFiles('.', true);
    return '```\n' + result.output + '\n```';
};

const generateSummary = async (messages: Message[]): Promise<string> => {
    const conversation = messages
        .filter(m => m.role !== 'system')
        .map(m => `${m.role}: ${m.content}`)
        .join('\n\n');

    const summaryMessages: Message[] = [
        {
            role: 'system',
            content: loadPrompt('compress-summary')
        },
        {
            role: 'user',
            content: conversation
        }
    ];

    let summary = '';
    await streamCompletion(summaryMessages, (token) => {
        summary += token;
    });

    return summary;
};