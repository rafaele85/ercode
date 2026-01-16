import fs from 'fs';
import path from 'path';
import { getProjectRoot } from '../config/projectRoot.js';
import { ToolResult } from './types.js';

export const listFiles = (dirPath: string = '.', recursive: boolean = false): ToolResult => {
    const projectRoot = getProjectRoot();
    const fullPath = path.resolve(projectRoot, dirPath);

    if (!fullPath.startsWith(projectRoot)) {
        const error = 'Error: Access denied. Path is outside project root.';
        return { output: error, summary: `[list] ${dirPath}: ${error}` };
    }

    if (!fs.existsSync(fullPath)) {
        const error = `Error: Directory not found: ${dirPath}`;
        return { output: error, summary: `[list] ${error}` };
    }

    try {
        const entries = listDir(fullPath, projectRoot, recursive);
        const output = entries.join('\n');
        return { output, summary: `□ Listed ${dirPath || '.'} (${entries.length} items)` };
    } catch (error) {
        const msg = `Error listing directory: ${error}`;
        return { output: msg, summary: `[list] ${msg}` };
    }
};

const listDir = (dir: string, projectRoot: string, recursive: boolean): string[] => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const results: string[] = [];

    for (const entry of entries) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules') {
            continue;
        }

        const relativePath = path.relative(projectRoot, path.join(dir, entry.name));

        if (entry.isDirectory()) {
            results.push(`${relativePath}/`);
            if (recursive) {
                results.push(...listDir(path.join(dir, entry.name), projectRoot, recursive));
            }
        } else {
            results.push(relativePath);
        }
    }

    return results;
};