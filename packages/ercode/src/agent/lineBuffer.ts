export type LineBuffer = {
    completedLines: string[];
    pendingLine: string;
};

export const createLineBuffer = (): LineBuffer => ({
    completedLines: [],
    pendingLine: '',
});

export const appendToBuffer = (buffer: LineBuffer, text: string): LineBuffer => {
    const combined = buffer.pendingLine + text;
    const lines = combined.split('\n');
    const pendingLine = lines.pop() || '';
    const completedLines = [...buffer.completedLines, ...lines];

    return { completedLines, pendingLine };
};

const isToolLine = (line: string): boolean => {
    return line.includes('<tool') || line.includes('<param') || line.includes('</tool>') || line.includes('</param>');
};

export const getDisplayableLines = (buffer: LineBuffer): string[] => {
    return buffer.completedLines.filter((line) => !isToolLine(line));
};