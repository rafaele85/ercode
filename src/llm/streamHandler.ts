import { Message, streamChat } from './client.js';
import { LineBuffer, createLineBuffer, appendToBuffer, getDisplayableLines } from '../agent/lineBuffer.js';

export type StreamCallbacks = {
    onLines: (lines: string[]) => void;
    onComplete: (fullResponse: string) => void;
    onError: (error: string) => void;
};

export const handleStream = async (messages: Message[], callbacks: StreamCallbacks) => {
    let fullResponse = '';
    let buffer: LineBuffer = createLineBuffer();

    await streamChat(messages, (event) => {
        if (event.type === 'token') {
            fullResponse += event.content;
            buffer = appendToBuffer(buffer, event.content);
            callbacks.onLines(getDisplayableLines(buffer));
        } else if (event.type === 'done') {
            callbacks.onComplete(fullResponse);
        } else if (event.type === 'error') {
            callbacks.onError(event.content);
        }
    });
};