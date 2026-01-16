import fs from 'fs';
import path from 'path';
import { getProjectRoot } from '../config/projectRoot.js';

const getLogPath = (): string => {
    const projectRoot = getProjectRoot();
    const agentDir = path.join(projectRoot, '.agent');

    if (!fs.existsSync(agentDir)) {
        fs.mkdirSync(agentDir, { recursive: true });
    }

    return path.join(agentDir, 'debug.log');
};

export const log = (...args: unknown[]): void => {
    const timestamp = new Date().toISOString();
    const message = args.map(a =>
        typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)
    ).join(' ');

    fs.appendFileSync(getLogPath(), `[${timestamp}] ${message}\n`);
};

export const clearLog = (): void => {
    const logPath = getLogPath();
    if (fs.existsSync(logPath)) {
        fs.writeFileSync(logPath, '');
    }
};