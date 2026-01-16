import React from 'react';
import { Text } from 'ink';
import { marked, MarkedExtension } from 'marked';
import { markedTerminal } from 'marked-terminal';

marked.use(markedTerminal() as MarkedExtension);

type Props = {
    children: string;
};

export const Markdown = ({ children }: Props) => {
    let rendered = marked.parse(children) as string;

    // Fix backticks not processed in list items
    rendered = rendered.replace(/`([^`]+)`/g, '\x1b[33m$1\x1b[0m');

    return <Text>{rendered}</Text>;
};