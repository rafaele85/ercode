let remoteUrl: string | null = null;

export const setRemoteUrl = (url: string | null): void => {
    remoteUrl = url;
};

export const getRemoteUrl = (): string | null => {
    return remoteUrl;
};