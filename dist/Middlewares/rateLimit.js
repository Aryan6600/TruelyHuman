import { config } from 'dotenv';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import jwt from 'jsonwebtoken';
import { redis } from '../DB/redis.js';
config();
export const apiRateLimiter = rateLimit({
    windowMs: 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: (req) => req.path === '/static' || req.path.startsWith('/static/'),
    keyGenerator: (req) => {
        const accessToken = req.cookies?.access_token;
        if (accessToken && process.env.JWT_SECRET) {
            try {
                const payload = jwt.verify(accessToken, process.env.JWT_SECRET);
                if (typeof payload.sub === 'string')
                    return `user:${payload.sub}`;
            }
            catch { }
        }
        return `ip:${ipKeyGenerator(req.ip || '127.0.0.1')}`;
    },
    store: new RedisStore({
        prefix: 'rl:',
        sendCommand: async (...args) => {
            if (!redis.isOpen)
                await redis.connect();
            return redis.sendCommand(args);
        }
    }),
    handler: (_req, res) => {
        res.status(429).json({ error: 'Too many requests. Please retry after 1 second.' });
    }
});
//# sourceMappingURL=rateLimit.js.map