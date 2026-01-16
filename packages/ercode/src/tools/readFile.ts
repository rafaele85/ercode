import fs from 'fs';
import path from 'path';
import { getProjectRoot } from '../config/projectRoot.js';
import { ToolResult } from './types.js';

export const readFile = (filePath: string): ToolResult => {
    const projectRoot = getProjectRoot();
    const fullPath = path.resolve(projectRoot, filePath);

    if (!fullPath.startsWith(projectRoot)) {
        const error = `Error: Access denied. Path is outside project root.`;
        return { output: error, summary: `○ [read] ${filePath}: ${error}` };
    }

    if (!fs.existsSync(fullPath)) {
        const error = `Error: File not found: ${filePath}`;
        return { output: error, summary: `○ [read] ${filePath}: ${error}` };
    }

    try {
        const content = fs.readFileSync(fullPath, 'utf-8');
        const lines = content.split('\n').length;
        return { output: content, summary: `○ [read] ${filePath} (${lines} lines)` };
    } catch (error) {
        const msg = `Error reading file: ${error}`;
        return { output: msg, summary: `○ [read] ${filePath}: ${msg}` };
    }
};