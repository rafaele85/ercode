import React from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';

type Props = {
    value: string;
    onChange: (value: string) => void;
    onSubmit: (value: string) => void;
    isLoading: boolean;
};

export const InputBox = ({ value, onChange, onSubmit, isLoading }: Props) => {
    return (
        <Box borderStyle="single" paddingX={1}>
            <Text bold color="green">&gt; </Text>
            <TextInput value={value} onChange={onChange} onSubmit={onSubmit} />
            {isLoading && <Text color="yellow"> ...</Text>}
        </Box>
    );
};