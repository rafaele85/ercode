import React from 'react';
import { Box, Text } from 'ink';
import { DisplayMessage } from '../llm/chat.js';
import { getVisibleMessages, formatMessage } from './messageUtils.js';
import { Markdown } from './Markdown.js';
import { getRemoteUrl } from '../config/remote.js';
import { getProjectRoot } from '../config/projectRoot.js';

type Props = {
    displayMessages: DisplayMessage[];
    streamingLines: string[];
    maxLines: number;
    width: number;
};

export const HistoryBox = ({ displayMessages, streamingLines, maxLines, width }: Props) => {
    const formattedMessages = displayMessages.map(formatMessage);
    if (streamingLines.length > 0) {
        formattedMessages.push(`Assistant: ${streamingLines.join('\n')}`);
    }

    const welcome = displayMessages.length === 0 && streamingLines.length === 0
        ? 'Welcome to Ercode. Type a message below.'
        : '';

    const visibleMessages = getVisibleMessages([welcome, ...formattedMessages], maxLines - 1, width);

    const remoteUrl = getRemoteUrl();
    const projectRoot = getProjectRoot();
    const modeIndicator = remoteUrl
        ? `● Remote: ${remoteUrl} → ${projectRoot}`
        : `○ Local: ${projectRoot}`;

    return (
        <Box
            flexDirection="column"
            height={maxLines}
            overflow="hidden"
            borderStyle="single"
            paddingX={1}
        >
            <Box justifyContent="space-between">
                <Text bold color="cyan">Ercode</Text>
                <Text color={remoteUrl ? 'green' : 'gray'}>{modeIndicator}</Text>
            </Box>
            {visibleMessages.map((msg, i) => (
                <Markdown key={i}>{msg}</Markdown>
            ))}
        </Box>
    );
};