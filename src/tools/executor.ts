import { ToolCall } from '../agent/toolParser.js';
import { writeFile } from './writeFile.js';
import { readFile } from './readFile.js';
import { ToolResult } from './types.js';

export const executeTool = (tool: ToolCall): ToolResult => {
    switch (tool.name) {
        case 'read_file':
            return readFile(tool.params.path);
        case 'write_file':
            return writeFile(tool.params.path, tool.params.content);
        default:
            const error = `Error: Unknown tool "${tool.name}"`;
            return { output: error, summary: `🔧 ${error}` };
    }
};