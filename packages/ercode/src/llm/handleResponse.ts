import { Message } from './client.js';
import { parseToolCall } from '../agent/toolParser.js';
import { ToolCall } from '../tools/types.js';
import { stripToolXml } from '../agent/stripToolXml.js';

export type ResponseResult = {
    displayText: string;
    newHistory: Message[];
    toolCall: ToolCall | null;
};

export const handleAssistantResponse = (
    fullResponse: string,
    history: Message[]
): ResponseResult => {
    const toolCall = parseToolCall(fullResponse);
    const assistantMsg: Message = { role: 'assistant', content: fullResponse };

    if (toolCall) {
        const cleanText = stripToolXml(fullResponse);
        return {
            displayText: cleanText,
            newHistory: [...history, assistantMsg],
            toolCall,
        };
    }

    return {
        displayText: fullResponse,
        newHistory: [...history, assistantMsg],
        toolCall: null,
    };
};