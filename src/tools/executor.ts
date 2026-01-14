import { ToolCall } from '../agent/toolParser.js';
import { writeFile } from './writeFile.js';

export const executeTool = (projectRoot: string, tool: ToolCall): string => {
    switch (tool.name) {
        case 'write_file':
            return writeFile(projectRoot, tool.params.path, tool.params.content);
        default:
            return `Error: Unknown tool "${tool.name}"`;
    }
};