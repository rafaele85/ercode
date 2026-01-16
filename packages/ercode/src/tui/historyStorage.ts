import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { existsSync } from 'fs';

const getHistoryPath = (projectRoot: string) => {
    return join(projectRoot, '.agent', 'input-history.json');
};

export const loadInputHistory = (projectRoot: string): string[] => {
    const path = getHistoryPath(projectRoot);
    if (!existsSync(path)) {
        return [];
    }
    try {
        const content = readFileSync(path, 'utf-8');
        return JSON.parse(content);
    } catch {
        return [];
    }
};

export const saveInputHistory = (projectRoot: string, history: string[]) => {
    const path = getHistoryPath(projectRoot);
    try {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, JSON.stringify(history, null, 2), 'utf-8');
    } catch {
        // ignore save errors
    }
};