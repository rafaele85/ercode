import { useState } from 'react';
import { streamChat, Message } from './client.js';
import { buildSystemPrompt } from '../agent/systemPrompt.js';
import { handleAssistantResponse } from './handleResponse.js';
import { LineBuffer, createLineBuffer, appendToBuffer, getDisplayableLines } from '../agent/lineBuffer.js';

export type DisplayMessage = {
    role: 'user' | 'assistant';
    content: string;
};

export const useChat = () => {
    const [chatHistory, setChatHistory] = useState<Message[]>([]);
    const [displayMessages, setDisplayMessages] = useState<DisplayMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [streamingLines, setStreamingLines] = useState<string[]>([]);

    const projectRoot = process.cwd();
    const systemMessage: Message = {
        role: 'system',
        content: buildSystemPrompt(projectRoot)
    };

    const sendMessage = async (content: string) => {
        if (!content.trim() || isLoading) {
            return;
        }

        const userMessage: Message = { role: 'user', content };
        const newHistory = [...chatHistory, userMessage];
        setChatHistory(newHistory);
        setDisplayMessages((prev) => [...prev, { role: 'user', content }]);
        setIsLoading(true);
        setStreamingLines([]);

        let fullResponse = '';
        let buffer: LineBuffer = createLineBuffer();
        const messagesWithSystem = [systemMessage, ...newHistory];

        await streamChat(messagesWithSystem, (event) => {
            if (event.type === 'token') {
                fullResponse += event.content;
                buffer = appendToBuffer(buffer, event.content);
                setStreamingLines(getDisplayableLines(buffer));
            } else if (event.type === 'done') {
                const result = handleAssistantResponse(fullResponse, newHistory);
                setChatHistory(result.newHistory);

                if (result.toolCall) {
                    if (result.displayText) {
                        setDisplayMessages((prev) => [...prev, { role: 'assistant', content: result.displayText }]);
                    }
                    setDisplayMessages((prev) => [...prev, { role: 'assistant', content: `Error: Tool "${result.toolCall!.name}" not implemented` }]);
                } else {
                    setDisplayMessages((prev) => [...prev, { role: 'assistant', content: result.displayText }]);
                }

                setStreamingLines([]);
                setIsLoading(false);
            } else if (event.type === 'error') {
                setDisplayMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${event.content}` }]);
                setStreamingLines([]);
                setIsLoading(false);
            }
        });
    };

    return { displayMessages, isLoading, streamingLines, sendMessage };
};