import fs from 'fs';
import path from 'path';
import { getProjectRoot } from '../config/projectRoot.js';
import { ToolResult } from './types.js';

export const writeFile = (filePath: string, content: string): ToolResult => {
    const projectRoot = getProjectRoot();
    const fullPath = path.resolve(projectRoot, filePath);

    if (!fullPath.startsWith(projectRoot)) {
        const error = `Error: Access denied. Path is outside project root.`;
        return { output: error, summary: `[write]️ ${filePath}: ${error}` };
    }

    try {
        fs.mkdirSync(path.dirname(fullPath), { recursive: true });
        fs.writeFileSync(fullPath, content, 'utf-8');
        return { output: 'File written successfully.', summary: `[write]️ Wrote ${filePath}` };
    } catch (error) {
        const msg = `Error writing file: ${error}`;
        return { output: msg, summary: `[write]️ ${filePath}: ${msg}` };
    }
};