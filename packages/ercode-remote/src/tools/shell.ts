import { spawn } from 'child_process';
import { FastifyInstance } from 'fastify';
import { ToolResult } from '../types.js';

type ShellBody = {
    command: string;
};

export const registerShell = (fastify: FastifyInstance) => {
    fastify.post<{ Body: ShellBody }>('/tools/shell', async (request) => {
        const { command } = request.body;
        const projectRoot = request.projectRoot;

        return new Promise<ToolResult>((resolve) => {
            const proc = spawn(command, {
                cwd: projectRoot,
                shell: true,
            });

            let output = '';

            proc.stdout.on('data', (data) => {
                output += data.toString();
            });

            proc.stderr.on('data', (data) => {
                output += data.toString();
            });

            proc.on('error', (err) => {
                resolve({ output: err.message, summary: `■ ${command}: error` });
            });

            proc.on('close', (code) => {
                if (code === 0) {
                    resolve({ output: output || '(no output)', summary: `■ ${command}` });
                } else {
                    resolve({ output, summary: `■ ${command} (exit ${code})` });
                }
            });
        });
    });

    console.log('Registered tool ' + '/tools/shell');
};