import React, { useState } from 'react';
import { Box, useApp, useInput, useStdout } from 'ink';
import { useChat } from '../llm/chat.js';
import { useInputHistory } from './useInputHistory.js';
import { HistoryBox } from './HistoryBox.js';
import { InputBox } from './InputBox.js';

const projectRoot = process.cwd();

export const App = () => {
    const { exit } = useApp();
    const { stdout } = useStdout();
    const { displayMessages, isLoading, streamingLines, sendMessage } = useChat();
    const { addToHistory, navigateUp, navigateDown } = useInputHistory(projectRoot);
    const [input, setInput] = useState('');

    useInput((_, key) => {
        if (key.ctrl && key.name === 'c') {
            exit();
        }
        if (key.upArrow) {
            setInput(navigateUp(input));
        }
        if (key.downArrow) {
            setInput(navigateDown());
        }
    });

    const handleSubmit = async (value: string) => {
        addToHistory(value);
        setInput('');
        await sendMessage(value);
    };

    const terminalHeight = stdout?.rows ?? 24;
    const terminalWidth = (stdout?.columns ?? 80) - 4;
    const historyMaxLines = terminalHeight - 6;

    return (
        <Box flexDirection="column" width="100%" height="100%">
            <HistoryBox
                displayMessages={displayMessages}
                streamingLines={streamingLines}
                maxLines={historyMaxLines}
                width={terminalWidth}
            />
            <InputBox
                value={input}
                onChange={setInput}
                onSubmit={handleSubmit}
                isLoading={isLoading}
            />
        </Box>
    );
};