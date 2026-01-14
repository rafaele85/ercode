export type ToolCall = {
    name: string;
    params: Record<string, string>;
};

export const parseToolCall = (text: string): ToolCall | null => {
    const toolMatch = text.match(/<tool name="([^"]+)">([\s\S]*?)<\/tool>/);
    if (!toolMatch) {
        return null;
    }

    const name = toolMatch[1];
    const paramsBlock = toolMatch[2];
    const params: Record<string, string> = {};

    const paramRegex = /<param name="([^"]+)">([^<]*)<\/param>/g;
    let match: RegExpExecArray | null;
    while ((match = paramRegex.exec(paramsBlock)) !== null) {
        params[match[1]] = match[2];
    }

    return { name, params };
};