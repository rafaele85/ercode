import { useState } from 'react';
import { Message } from './client.js';
import { buildSystemPrompt } from '../agent/systemPrompt.js';
import { handleAssistantResponse } from './handleResponse.js';
import { handleStream } from './streamHandler.js';
import { executeTool } from '../tools/executor.js';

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

    const addDisplayMessage = (role: 'user' | 'assistant', content: string) => {
        setDisplayMessages((prev) => [...prev, { role, content }]);
    };

    const handleComplete = (fullResponse: string, history: Message[]) => {
        const result = handleAssistantResponse(fullResponse, history);
        setChatHistory(result.newHistory);

        if (result.toolCall) {
            if (result.displayText) {
                addDisplayMessage('assistant', result.displayText);
            }
            const toolResult = executeTool(projectRoot, result.toolCall);
            addDisplayMessage('assistant', toolResult);
        } else {
            addDisplayMessage('assistant', result.displayText);
        }

        setStreamingLines([]);
        setIsLoading(false);
    };

    const handleError = (error: string) => {
        addDisplayMessage('assistant', `Error: ${error}`);
        setStreamingLines([]);
        setIsLoading(false);
    };

    const sendMessage = async (content: string) => {
        if (!content.trim() || isLoading) {
            return;
        }

        const userMessage: Message = { role: 'user', content };
        const newHistory = [...chatHistory, userMessage];
        setChatHistory(newHistory);
        addDisplayMessage('user', content);
        setIsLoading(true);
        setStreamingLines([]);

        const messagesWithSystem = [systemMessage, ...newHistory];

        await handleStream(messagesWithSystem, {
            onLines: setStreamingLines,
            onComplete: (fullResponse) => handleComplete(fullResponse, newHistory),
            onError: handleError,
        });
    };

    return { displayMessages, isLoading, streamingLines, sendMessage };
};