import { ToolCall, ToolResult } from './types.js';
import { writeFile } from './writeFile.js';
import { readFile } from './readFile.js';
import { shell } from './shell.js';
import { listFiles } from './listFiles.js';
import { isRemoteEnabled, executeRemoteTool } from './remoteExecutor.js';
import { getProjectRoot } from '../config/projectRoot.js';

export type ExecuteOptions = {
    onChunk?: (chunk: string) => void;
};

const executeLocalTool = async (
    tool: ToolCall,
    options: ExecuteOptions = {}
): Promise<ToolResult> => {
    switch (tool.name) {
        case 'read_file':
            return readFile(tool.path);
        case 'write_file':
            return writeFile(tool.path, tool.content);
        case 'shell':
            return shell(tool.command, options.onChunk);
        case 'list_files':
            return listFiles(tool.path, tool.recursive);
        default:
            const error = `Error: Unknown tool "${(tool as any).name}"`;
            return { output: error, summary: `★ ${error}` };
    }
};

export const executeTool = async (
    tool: ToolCall,
    options: ExecuteOptions = {}
): Promise<ToolResult> => {
    if (isRemoteEnabled()) {
        const projectRoot = getProjectRoot();
        return executeRemoteTool(tool, projectRoot);
    }
    return executeLocalTool(tool, options);
};