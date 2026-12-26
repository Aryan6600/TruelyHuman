import { config } from 'dotenv';
import { createClient } from 'redis';
config();
let connectionString = process.env.REDIS_CONN_STRING;
if (!connectionString) {
    throw new Error('REDIS_CONN_STRING not configured in .env');
}
if (connectionString.startsWith('http://')) {
    connectionString = connectionString.replace('http://', 'redis://');
}
else if (connectionString.startsWith('https://')) {
    connectionString = connectionString.replace('https://', 'rediss://');
}
export const redis = createClient({ url: connectionString });
redis.on('error', (error) => {
    console.error('Redis connection error:', error.message);
});
export async function ConnectRedis() {
    if (!redis.isOpen) {
        await redis.connect();
    }
    return redis;
}
//# sourceMappingURL=redis.js.map