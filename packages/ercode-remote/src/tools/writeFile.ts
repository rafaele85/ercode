import fs from 'fs';
import path from 'path';
import { FastifyInstance } from 'fastify';

type WriteFileBody = {
    path: string;
    content: string;
};

export const registerWriteFile = (fastify: FastifyInstance) => {
    fastify.post<{ Body: WriteFileBody }>('/tools/write_file', async (request) => {
        const { path: filePath, content } = request.body;
        const projectRoot = request.projectRoot;
        const fullPath = path.resolve(projectRoot, filePath);

        if (!fullPath.startsWith(projectRoot)) {
            const error = 'Error: Access denied. Path is outside project root.';
            return { output: error, summary: `● ${filePath}: ${error}` };
        }

        try {
            fs.mkdirSync(path.dirname(fullPath), { recursive: true });
            fs.writeFileSync(fullPath, content, 'utf-8');
            return { output: 'File written successfully.', summary: `● ${filePath}` };
        } catch (error) {
            const msg = `Error writing file: ${error}`;
            return { output: msg, summary: `● ${filePath}: ${msg}` };
        }
    });

    console.log('Registered tool ' + '/tools/write_file');
};