import React from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import Spinner from 'ink-spinner';

type Props = {
    value: string;
    onChange: (value: string) => void;
    onSubmit: (value: string) => void;
    isLoading: boolean;
};

export const InputBox = ({ value, onChange, onSubmit, isLoading }: Props) => {
    return (
        <Box borderStyle="single" paddingX={1}>
            {isLoading ? (
                <Text>
                    <Spinner type="pipe" />
                    Thinking...
                </Text>
            ) : (
                <Box>
                    <Text bold color="green">&gt; </Text>
                    <TextInput value={value} onChange={onChange} onSubmit={onSubmit} />
                </Box>
            )}
        </Box>
    );
};