import { execSync } from 'child_process';
import { getProjectRoot } from '../config/projectRoot.js';
import { ToolResult } from './types.js';

export const shell = (command: string): ToolResult => {
    const projectRoot = getProjectRoot();

    try {
        const output = execSync(command, {
            cwd: projectRoot,
            encoding: 'utf-8',
            timeout: 30000,
            maxBuffer: 1024 * 1024,
        });
        const result = output || '(no output)';
        return { output: result, summary: `■ [shell] ${command}` };
    } catch (error: any) {
        if (error.stdout || error.stderr) {
            const output = `Exit code ${error.status}\n${error.stdout || ''}${error.stderr || ''}`;
            return { output, summary: `■ [shell] ${command} (exit ${error.status})` };
        }
        return { output: error.message, summary: `■ [shell] ${command}: error` };
    }
};