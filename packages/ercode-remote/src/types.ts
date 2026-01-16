declare module 'fastify' {
    interface FastifyRequest {
        projectRoot: string;
    }
}

export type ToolResult = {
    output: string;
    summary: string;
};