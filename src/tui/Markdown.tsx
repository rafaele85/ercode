import React from 'react';
import { Text } from 'ink';
import {marked, MarkedExtension} from 'marked';
import { markedTerminal } from 'marked-terminal';

marked.use(markedTerminal() as MarkedExtension);

type Props = {
    children: string;
};

export const Markdown = ({ children }: Props) => {
    const rendered = marked.parse(children) as string;
    return <Text>{rendered}</Text>;
};