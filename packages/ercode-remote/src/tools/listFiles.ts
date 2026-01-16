import fs from 'fs';
import path from 'path';
import { FastifyInstance } from 'fastify';

type ListFilesBody = {
    path?: string;
    recursive?: boolean;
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

export const registerListFiles = (fastify: FastifyInstance) => {
    fastify.post<{ Body: ListFilesBody }>('/tools/list_files', async (request) => {
        const { path: dirPath = '.', recursive = false } = request.body;
        const projectRoot = request.projectRoot;
        const fullPath = path.resolve(projectRoot, dirPath);

        if (!fullPath.startsWith(projectRoot)) {
            const error = 'Error: Access denied. Path is outside project root.';
            return { output: error, summary: `□ ${dirPath}: ${error}` };
        }

        if (!fs.existsSync(fullPath)) {
            const error = `Error: Directory not found: ${dirPath}`;
            return { output: error, summary: `□ ${error}` };
        }

        try {
            const entries = listDir(fullPath, projectRoot, recursive);
            const output = entries.join('\n');
            return { output, summary: `□ ${dirPath || '.'} (${entries.length} items)` };
        } catch (error) {
            const msg = `Error listing directory: ${error}`;
            return { output: msg, summary: `□ ${msg}` };
        }
    });

    console.log('Registered tool ' + '/tools/list_files');
};