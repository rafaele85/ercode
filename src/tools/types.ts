export type ToolResult = {
    output: string;
    summary: string;
};

export type StreamingToolResult = {
    execute: (onChunk: (chunk: string) => void) => Promise<ToolResult>;
};

export type ReadFileTool = {
    name: 'read_file';
    path: string;
};

export type WriteFileTool = {
    name: 'write_file';
    path: string;
    content: string;
};

export type ShellTool = {
    name: 'shell';
    command: string;
};

export type ListFilesTool = {
    name: 'list_files';
    path?: string;
    recursive?: boolean;
};

export type ToolCall = ReadFileTool | WriteFileTool | ShellTool | ListFilesTool;