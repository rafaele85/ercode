import fs from 'fs';
import path from 'path';
import { FastifyInstance } from 'fastify';

type ReadFileBody = {
    path: string;
};

export const registerReadFile = (fastify: FastifyInstance) => {
    fastify.post<{ Body: ReadFileBody }>('/tools/read_file', async (request) => {
        const { path: filePath } = request.body;
        const projectRoot = request.projectRoot;
        const fullPath = path.resolve(projectRoot, filePath);

        if (!fullPath.startsWith(projectRoot)) {
            const error = 'Error: Access denied. Path is outside project root.';
            return { output: error, summary: `○ ${filePath}: ${error}` };
        }

        if (!fs.existsSync(fullPath)) {
            const error = `Error: File not found: ${filePath}`;
            return { output: error, summary: `○ ${filePath}: ${error}` };
        }

        try {
            const content = fs.readFileSync(fullPath, 'utf-8');
            const lines = content.split('\n').length;
            return { output: content, summary: `○ ${filePath} (${lines} lines)` };
        } catch (error) {
            const msg = `Error reading file: ${error}`;
            return { output: msg, summary: `○ ${filePath}: ${msg}` };
        }
    });

    console.log('Registered tool ' + '/tools/read_file');
};