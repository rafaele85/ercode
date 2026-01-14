import { useState } from 'react';
import { streamChat, Message } from './client.js';
import {buildSystemPrompt} from "../agent/systemPrompt";

export const useChat = () => {
    const [chatHistory, setChatHistory] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [assistantResponse, setAssistantResponse] = useState('');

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
        setIsLoading(true);
        setAssistantResponse('');

        let fullResponse = '';
        const messagesWithSystem = [systemMessage, ...newHistory];

        await streamChat(messagesWithSystem, (event) => {
            if (event.type === 'token') {
                fullResponse += event.content;
                setAssistantResponse(fullResponse);
            } else if (event.type === 'done') {
                setChatHistory((prev) => [...prev, { role: 'assistant', content: fullResponse }]);
                setAssistantResponse('');
                setIsLoading(false);
            } else if (event.type === 'error') {
                setChatHistory((prev) => [...prev, { role: 'assistant', content: `Error: ${event.content}` }]);
                setAssistantResponse('');
                setIsLoading(false);
            }
        });
    };

    return { chatHistory, isLoading, assistantResponse, sendMessage };
};