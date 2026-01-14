import { ToolCall } from '../agent/toolParser.js';
import { writeFile } from './writeFile.js';
import {getProjectRoot} from "../config/projectRoot";

export const executeTool = (tool: ToolCall): string => {
    switch (tool.name) {
        case 'write_file':
            return writeFile(getProjectRoot(), tool.params.path, tool.params.content);
        default:
            return `Error: Unknown tool "${tool.name}"`;
    }
};