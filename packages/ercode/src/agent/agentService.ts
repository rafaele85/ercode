import { Message } from '../llm/client.js';
import { buildSystemPrompt } from './systemPrompt.js';
import { handleAssistantResponse } from '../llm/handleResponse.js';
import { handleStream } from '../llm/streamHandler.js';
import { executeTool } from '../tools/executor.js';
import { getProjectRoot } from '../config/projectRoot.js';
import { shouldCompress, compressContext } from './compressContext.js';

export type AgentCallbacks = {
    onDisplayMessage: (role: 'user' | 'assistant', content: string) => void;
    onStreamingLines: (lines: string[]) => void;
    onComplete: () => void;
    onError: (error: string) => void;
};

type Agent = {
    sendMessage: (content: string, callbacks: AgentCallbacks) => Promise<void>;
};

let agent: Agent | null = null;

const createAgentInstance = (): Agent => {
    const projectRoot = getProjectRoot();
    let chatHistory: Message[] = [];
    const systemPromptText = buildSystemPrompt(projectRoot);
    const systemMessage: Message = {
        role: 'system',
        content: systemPromptText
    };

    const processResponse = async (callbacks: AgentCallbacks) => {
        callbacks.onStreamingLines([]);

        if (shouldCompress(chatHistory)) {
            chatHistory = await compressContext(chatHistory, systemPromptText);
        }

        const messagesWithSystem = chatHistory[0]?.role === 'system'
            ? chatHistory
            : [systemMessage, ...chatHistory];

        await handleStream(messagesWithSystem, {
            onLines: callbacks.onStreamingLines,
            onComplete: async (fullResponse) => {
                const result = handleAssistantResponse(fullResponse, chatHistory);
                chatHistory = result.newHistory;

                if (result.toolCall) {
                    if (result.displayText) {
                        callbacks.onDisplayMessage('assistant', result.displayText);
                    }

                    // Stream shell output chunks
                    let toolOutput: string[] = [];
                    const toolResult = await executeTool(result.toolCall, {
                        onChunk: (chunk) => {
                            toolOutput.push(chunk);
                            callbacks.onStreamingLines([...toolOutput]);
                        }
                    });

                    callbacks.onStreamingLines([]);
                    callbacks.onDisplayMessage('assistant', toolResult.summary);

                    const toolResultMessage: Message = { role: 'user', content: `Tool result:\n${toolResult.output}` };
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

export const getAgent = (): Agent => {
    if (!agent) {
        agent = createAgentInstance();
    }
    return agent;
};
