import { writeFileSync, mkdirSync } from 'fs';
import { join, isAbsolute, dirname } from 'path';

export const writeFile = (projectRoot: string, path: string, content: string): string => {
    const fullPath = isAbsolute(path) ? path : join(projectRoot, path);

    if (!fullPath.startsWith(projectRoot)) {
        return `Error: Cannot write outside project root`;
    }

    try {
        mkdirSync(dirname(fullPath), { recursive: true });
        writeFileSync(fullPath, content, 'utf-8');
        return `File written: ${path}`;
    } catch (err) {
        return `Error writing file: ${err}`;
    }
};