import Fastify from 'fastify';
import { registerReadFile } from './tools/readFile.js';

const fastify = Fastify({ logger: true });

fastify.decorateRequest('projectRoot', '');

fastify.addHook('preHandler', async (request, reply) => {
    if (request.url === '/health') {
        return;
    }

    const root = request.headers['x-project-root'];
    if (!root || typeof root !== 'string') {
        reply.code(400).send({ error: 'Missing X-Project-Root header' });
        return;
    }

    request.projectRoot = root;
});

fastify.get('/health', async () => {
    return { status: 'ok' };
});

registerReadFile(fastify);

const port = parseInt(process.env.REMOTE_PORT || '10001');

fastify.listen({ port, host: '0.0.0.0' }, (err, address) => {
    if (err) {
        console.error(err);
        process.exit(1);
    }
    console.log(`ercode-remote listening on ${address}`);
});