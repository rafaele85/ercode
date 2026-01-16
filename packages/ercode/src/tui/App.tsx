import React, { useState } from 'react';
import { Box, useApp, useInput, useStdout } from 'ink';
import { useChat } from '../llm/chat.js';
import { useInputHistory } from './useInputHistory.js';
import { HistoryBox } from './HistoryBox.js';
import { InputBox } from './InputBox.js';
import path from 'path';
import {getProjectRoot, setProjectRoot} from '../config/projectRoot.js';

const npmRoot = process.env.INIT_CWD || process.cwd();

const root = process.argv[2]
    ? path.resolve(npmRoot, process.argv[2])
    : npmRoot;

setProjectRoot(root);

setProjectRoot(root);

export const App = () => {
    const { exit } = useApp();
    const { stdout } = useStdout();
    const { displayMessages, isLoading, streamingLines, sendMessage } = useChat();
    const { addToHistory, navigateUp, navigateDown } = useInputHistory(getProjectRoot());
    const [input, setInput] = useState('');

    useInput((_, key) => {
        if (key.ctrl && (key as unknown as {name: string}).name === 'c') {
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
    const inputBoxHeight = 3; // border + input line
    const historyBoxHeight = terminalHeight - inputBoxHeight + 3;
    const historyMaxLines = historyBoxHeight - 3; // subtract border + title

    return (
        <Box flexDirection="column" width="100%" height={terminalHeight}>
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