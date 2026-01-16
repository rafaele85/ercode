import { spawn } from 'child_process';
import { getProjectRoot } from '../config/projectRoot.js';
import { ToolResult } from './types.js';


export const shell = (
    command: string,
    onChunk?: (chunk: string) => void
): Promise<ToolResult> => {
    const projectRoot = getProjectRoot();
    const proc = spawn(command, {
        cwd: projectRoot,
        shell: true,
    });

    return new Promise((resolve) => {
        let output = '';

        proc.stdout.on('data', (data) => {
            const chunk = data.toString();
            output += chunk;
            onChunk?.(chunk);
        });

        proc.stderr.on('data', (data) => {
            const chunk = data.toString();
            output += chunk;
            onChunk?.(chunk);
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
};