import path from 'path';

export type CliArgs = {
    projectRoot: string;
    remoteUrl: string | null;
};

export const parseArgs = (): CliArgs => {
    const arg = process.argv[2];

    if (!arg) {
        return { projectRoot: process.cwd(), remoteUrl: null };
    }

    // Check for remote format: host:port:/path
    const remoteMatch = arg.match(/^([^:]+):(\d+):(.+)$/);
    if (remoteMatch) {
        const [, host, port, remotePath] = remoteMatch;
        return {
            projectRoot: remotePath,
            remoteUrl: `http://${host}:${port}`,
        };
    }

    // Local path
    const npmRoot = process.env.INIT_CWD || process.cwd();
    return {
        projectRoot: path.resolve(npmRoot, arg),
        remoteUrl: null,
    };
};