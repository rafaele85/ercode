import { Message } from '../llm/client.js';
import { buildSystemPrompt } from './systemPrompt.js';
import { handleAssistantResponse } from '../llm/handleResponse.js';
import { handleStream } from '../llm/streamHandler.js';
import { executeTool } from '../tools/executor.js';

export type AgentCallbacks = {
    onDisplayMessage: (role: 'user' | 'assistant', content: string) => void;
    onStreamingLines: (lines: string[]) => void;
    onComplete: () => void;
    onError: (error: string) => void;
};

export const createAgent = (projectRoot: string) => {
    let chatHistory: Message[] = [];
    const systemMessage: Message = {
        role: 'system',
        content: buildSystemPrompt(projectRoot)
    };

    const processResponse = async (callbacks: AgentCallbacks) => {
        callbacks.onStreamingLines([]);
        const messagesWithSystem = [systemMessage, ...chatHistory];

        await handleStream(messagesWithSystem, {
            onLines: callbacks.onStreamingLines,
            onComplete: async (fullResponse) => {
                const result = handleAssistantResponse(fullResponse, chatHistory);
                chatHistory = result.newHistory;

                if (result.toolCall) {
                    if (result.displayText) {
                        callbacks.onDisplayMessage('assistant', result.displayText);
                    }
                    const toolResult = executeTool(projectRoot, result.toolCall);
                    callbacks.onDisplayMessage('assistant', toolResult);

                    const toolResultMessage: Message = { role: 'user', content: `Tool result:\n${toolResult}` };
                    chatHistory = [...chatHistory, toolResultMessage];

                    await processResponse(callbacks);
                } else {
                    callbacks.onDisplayMessage('assistant', result.displayText);
                    callbacks.onStreamingLines([]);
                    callbacks.onComplete();
                }
            },
            onError: (error) => {
                callbacks.onError(error);
            },
        });
    };

    const sendMessage = async (content: string, callbacks: AgentCallbacks) => {
        const userMessage: Message = { role: 'user', content };
        chatHistory = [...chatHistory, userMessage];
        callbacks.onDisplayMessage('user', content);

        await processResponse(callbacks);
    };

    return { sendMessage };
};