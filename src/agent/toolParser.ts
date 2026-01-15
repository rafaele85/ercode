import { ToolCall } from '../tools/types.js';

export const parseToolCall = (text: string): ToolCall | null => {
    const toolMatch = text.match(/<tool name="([^"]+)">([\s\S]*?)<\/tool>/);
    if (!toolMatch) {
        return null;
    }

    const name = toolMatch[1];
    const paramsBlock = toolMatch[2];

    const params: Record<string, string> = {};
    const paramRegex = /<param name="([^"]+)">([^<]*)<\/param>/g;
    let match;
    while ((match = paramRegex.exec(paramsBlock)) !== null) {
        params[match[1]] = match[2];
    }

    switch (name) {
        case 'read_file':
            return { name, path: params.path };
        case 'write_file':
            return { name, path: params.path, content: params.content };
        case 'shell':
            return { name, command: params.command };
        case 'list_files':
            return { name, path: params.path, recursive: params.recursive === 'true' };
        default:
            return null;
    }
};