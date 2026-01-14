export const stripToolXml = (text: string): string => {
    // Strip complete tool blocks
    let result = text.replace(/<tool name="[^"]+">[\s\S]*?<\/tool>/g, '');
    // Strip incomplete tool blocks (no closing tag yet)
    result = result.replace(/<tool name="[^"]*[\s\S]*$/g, '');
    return result.trim();
};