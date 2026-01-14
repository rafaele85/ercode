import { useState } from 'react';
import { createAgent } from '../agent/agentService.js';

export type DisplayMessage = {
    role: 'user' | 'assistant';
    content: string;
};

const projectRoot = process.cwd();
const agent = createAgent(projectRoot);

export const useChat = () => {
    const [displayMessages, setDisplayMessages] = useState<DisplayMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [streamingLines, setStreamingLines] = useState<string[]>([]);

    const sendMessage = async (content: string) => {
        if (!content.trim() || isLoading) {
            return;
        }

        setIsLoading(true);

        await agent.sendMessage(content, {
            onDisplayMessage: (role, text) => {
                setDisplayMessages((prev) => [...prev, { role, content: text }]);
            },
            onStreamingLines: setStreamingLines,
            onComplete: () => {
                setStreamingLines([]);
                setIsLoading(false);
            },
            onError: (error) => {
                setDisplayMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${error}` }]);
                setStreamingLines([]);
                setIsLoading(false);
            },
        });
    };

    return { displayMessages, isLoading, streamingLines, sendMessage };
};