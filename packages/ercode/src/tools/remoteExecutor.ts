import { ToolCall, ToolResult } from './types.js';
import { getRemoteUrl } from '../config/remote.js';

export const isRemoteEnabled = (): boolean => {
    return !!getRemoteUrl();
};

export const executeRemoteTool = async (
    tool: ToolCall,
    projectRoot: string
): Promise<ToolResult> => {
    const remoteUrl = getRemoteUrl();
    if (!remoteUrl) {
        throw new Error('Remote URL not configured');
    }

    const endpoint = `${remoteUrl}/tools/${tool.name}`;

    let body: Record<string, unknown>;
    switch (tool.name) {
        case 'read_file':
            body = { path: tool.path };
            break;
        case 'write_file':
            body = { path: tool.path, content: tool.content };
            break;
        case 'shell':
            body = { command: tool.command };
            break;
        case 'list_files':
            body = { path: tool.path, recursive: tool.recursive };
            break;
        default:
            return { output: `Unknown tool: ${(tool as {name: string}).name}`, summary: `★ Unknown tool` };
    }

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Project-Root': projectRoot,
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const error = await response.text();
            return { output: `Remote error: ${error}`, summary: `★ Remote error (${response.status})` };
        }

        return await response.json() as ToolResult;
    } catch (error) {
        return { output: `Connection error: ${error}`, summary: `★ Connection failed` };
    }
};