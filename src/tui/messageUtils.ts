import { DisplayMessage } from '../llm/chat.js';

export const calcLineHeight = (text: string, width: number) => {
    if (width <= 0) {
        return 1;
    }

    const lines = text.split('\n');
    let totalHeight = 0;

    for (const line of lines) {
        totalHeight += Math.ceil(line.length / width) || 1;
    }

    return totalHeight;
};

export const getVisibleMessages = (messages: string[], maxLines: number, width: number) => {
    const result: string[] = [];
    let usedLines = 0;

    for (let i = messages.length - 1; i >= 0; i--) {
        const lineHeight = calcLineHeight(messages[i], width);
        if (usedLines + lineHeight > maxLines) {
            break;
        }
        result.unshift(messages[i]);
        usedLines += lineHeight;
    }

    return result;
};

export const formatMessage = (msg: DisplayMessage) => {
    const prefix = msg.role === 'user' ? 'You' : 'Assistant';
    return `${prefix}: ${msg.content}`;
};