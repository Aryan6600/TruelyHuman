import jwt from 'jsonwebtoken';
import { config } from 'dotenv';
import AuthorModel from '../DB/Schema/AuthorSchema.js';
import { redis } from '../DB/redis.js';
config();
const accessSecret = process.env.JWT_SECRET;
const refreshSecret = process.env.REFRESH_JWT_SECRET;
if (!accessSecret || !refreshSecret) {
    throw new Error('JWT_SECRET and REFRESH_JWT_SECRET must be configured');
}
export function clearAuthCookies(res) {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
}
export function requireAuth(req, res, next) {
    const accessToken = req.cookies?.access_token;
    if (accessToken) {
        try {
            const payload = jwt.verify(accessToken, accessSecret);
            if (typeof payload.sub === 'string') {
                req.authUserId = payload.sub;
                next();
                return;
            }
        }
        catch { }
    }
    refresh(req, res, next);
}
async function refresh(req, res, next) {
    const refreshToken = req.cookies?.refresh_token;
    if (!refreshToken) {
        clearAuthCookies(res);
        res.redirect('/login');
        return;
    }
    let payload;
    try {
        payload = jwt.verify(refreshToken, refreshSecret);
    }
    catch {
        clearAuthCookies(res);
        res.redirect('/login');
        return;
    }
    if (typeof payload.sub !== 'string' || typeof payload.jti !== 'string') {
        clearAuthCookies(res);
        res.redirect('/login');
        return;
    }
    try {
        const sessionKey = `refresh:${payload.jti}`;
        const cached = await redis.get(sessionKey);
        if (cached) {
            const session = JSON.parse(cached);
            if (session.userId !== payload.sub) {
                clearAuthCookies(res);
                await redis.del(sessionKey);
                res.redirect('/login');
                return;
            }
        }
        else {
            const author = await AuthorModel.exists({ _id: payload.sub });
            if (!author) {
                clearAuthCookies(res);
                res.redirect('/login');
                return;
            }
            await redis.set(sessionKey, JSON.stringify({ userId: payload.sub }), { EX: 10 * 24 * 60 * 60 });
        }
        const accessToken = jwt.sign({}, accessSecret, { subject: payload.sub, expiresIn: '5m' });
        res.cookie('access_token', accessToken, { httpOnly: true, sameSite: 'lax', maxAge: 5 * 60 * 1000 });
        req.authUserId = payload.sub;
        next();
    }
    catch (error) {
        console.error(error);
        clearAuthCookies(res);
        res.redirect('/login');
    }
}
//# sourceMappingURL=auth.js.map