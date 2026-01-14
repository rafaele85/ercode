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
    console.error('--- getVisibleMessages ---');
    console.error(`maxLines: ${maxLines}, width: ${width}, messages: ${messages.length}`);

    const result: string[] = [];
    let usedLines = 0;

    for (let i = messages.length - 1; i >= 0; i--) {
        const lineHeight = calcLineHeight(messages[i], width);
        console.error(`msg[${i}]: height=${lineHeight}, usedLines=${usedLines}, wouldBe=${usedLines + lineHeight}`);
        if (usedLines + lineHeight > maxLines) {
            console.error(`BREAK at msg[${i}]`);
            break;
        }
        result.unshift(messages[i]);
        usedLines += lineHeight;
    }

    console.error(`returning ${result.length} messages`);
    return result;
};
export const formatMessage = (msg: DisplayMessage) => {
    const prefix = msg.role === 'user' ? 'You' : 'Assistant';
    return `${prefix}: ${msg.content}`;
};