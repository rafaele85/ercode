let projectRoot: string | null = null;

export const setProjectRoot = (path: string) => {
    projectRoot = path;
};

export const getProjectRoot = (): string => {
    if (!projectRoot) {
        throw new Error('Project root not initialized. Call setProjectRoot first.');
    }
    return projectRoot;
};