import React from 'react';
import { Box, Text } from 'ink';
import { DisplayMessage } from '../llm/chat.js';
import { getVisibleMessages, formatMessage } from './messageUtils.js';
import { Markdown } from './Markdown.js';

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
        ? ['Welcome to ercode. Type a message below.']
        : [];

    const visibleMessages = getVisibleMessages([...welcome, ...formattedMessages], maxLines, width);

    return (
        <Box
            flexDirection="column"
            height={maxLines}
            overflow="hidden"
            borderStyle="single"
            paddingX={1}
        >
            <Text bold color="cyan"> ercode </Text>
            {visibleMessages.map((msg, i) => (
                <Markdown key={i}>{msg}</Markdown>
            ))}
        </Box>
    );
};