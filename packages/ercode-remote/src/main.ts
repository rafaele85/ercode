import Fastify from 'fastify';

const fastify = Fastify({ logger: true });

fastify.get('/health', async () => {
    return { status: 'ok' };
});

const port = parseInt(process.env.REMOTE_PORT || '10001');

fastify.listen({ port, host: '0.0.0.0' }, (err, address) => {
    if (err) {
        console.error(err);
        process.exit(1);
    }
    console.log(`ercode-remote listening on ${address}`);
});
