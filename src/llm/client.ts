export type Message = {
    role: 'system' | 'user' | 'assistant';
    content: string;
};

export type StreamEvent = {
    type: 'token' | 'done' | 'error';
    content: string;
};

const LLM_URL = process.env.LLM_URL || 'http://localhost:8000/v1/chat/completions';
const LLM_MODEL = process.env.LLM_MODEL || 'default';

export const streamChat = async (
    messages: Message[],
    onEvent: (event: StreamEvent) => void
) => {
    try {
        const response = await fetch(LLM_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: LLM_MODEL,
                messages,
                stream: true,
            }),
        });

        if (!response.ok) {
            onEvent({ type: 'error', content: `HTTP ${response.status}` });
            return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
            onEvent({ type: 'error', content: 'No response body' });
            return;
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                break;
            }

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || trimmed === 'data: [DONE]') {
                    continue;
                }
                if (trimmed.startsWith('data: ')) {
                    try {
                        const json = JSON.parse(trimmed.slice(6));
                        const content = json.choices?.[0]?.delta?.content;
                        if (content) {
                            onEvent({ type: 'token', content });
                        }
                    } catch {
                        // ignore parse errors
                    }
                }
            }
        }

        onEvent({ type: 'done', content: '' });
    } catch (err) {
        onEvent({ type: 'error', content: String(err) });
    }
};


export const streamCompletion = async (
    messages: Message[],
    onToken: (token: string) => void
): Promise<string> => {
    return new Promise<string>((resolve, reject) => {
        let result = '';

        streamChat(messages, (event) => {
            if (event.type === 'token') {
                result += event.content;
                onToken(event.content);
            } else if (event.type === 'done') {
                resolve(result);
            } else if (event.type === 'error') {
                reject(new Error(event.content));
            }
        });
    });
};