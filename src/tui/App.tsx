import React, { useState } from 'react';
import { Box, Text, useApp, useInput, useStdout } from 'ink';
import TextInput from 'ink-text-input';
import { useChat, DisplayMessage } from '../llm/chat.js';

const calcLineHeight = (text: string, width: number) => {
    if (width <= 0) {
        return 1;
    }
    return Math.ceil(text.length / width) || 1;
};

const getVisibleMessages = (messages: string[], maxLines: number, width: number) => {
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

const formatMessage = (msg: DisplayMessage) => {
    const prefix = msg.role === 'user' ? 'You' : 'Assistant';
    return `${prefix}: ${msg.content}`;
};

export const App = () => {
    const { exit } = useApp();
    const { stdout } = useStdout();
    const { displayMessages, isLoading, streamingLines, sendMessage } = useChat();
    const [input, setInput] = useState('');

    useInput((_, key) => {
        if (key.ctrl && key.name === 'c') {
            exit();
        }
    });

    const handleSubmit = async (value: string) => {
        setInput('');
        await sendMessage(value);
    };

    const terminalHeight = stdout?.rows ?? 24;
    const terminalWidth = (stdout?.columns ?? 80) - 4;
    const historyMaxLines = terminalHeight - 6;

    const formattedMessages = displayMessages.map(formatMessage);
    if (streamingLines.length > 0) {
        formattedMessages.push(`Assistant: ${streamingLines.join('\n')}`);
    }

    const welcome = displayMessages.length === 0 && streamingLines.length === 0
        ? ['Welcome to ercode. Type a message below.']
        : [];

    const visibleMessages = getVisibleMessages([...welcome, ...formattedMessages], historyMaxLines, terminalWidth);

    return (
        <Box flexDirection="column" width="100%" height="100%">
            <Box flexDirection="column" flexGrow={1} borderStyle="single" paddingX={1}>
                <Text bold color="cyan"> ercode </Text>
                {visibleMessages.map((msg, i) => (
                    <Text key={i}>{msg}</Text>
                ))}
            </Box>
            <Box borderStyle="single" paddingX={1}>
                <Text bold color="green">&gt; </Text>
                <TextInput value={input} onChange={setInput} onSubmit={handleSubmit} />
                {isLoading && <Text color="yellow"> ...</Text>}
            </Box>
        </Box>
    );
};