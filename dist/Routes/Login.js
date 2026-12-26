import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { config } from 'dotenv';
import AuthorModel from '../DB/Schema/AuthorSchema.js';
import { redis } from '../DB/redis.js';
import { clearAuthCookies } from '../Middlewares/auth.js';
config();
const router = Router();
const accessSecret = process.env.JWT_SECRET;
const refreshSecret = process.env.REFRESH_JWT_SECRET;
if (!accessSecret || !refreshSecret) {
    throw new Error('JWT_SECRET and REFRESH_JWT_SECRET must be configured');
}
router.get('/', async (req, res) => {
    const accessToken = req.cookies?.access_token;
    if (accessToken) {
        try {
            jwt.verify(accessToken, accessSecret);
            res.redirect('/');
            return;
        }
        catch { }
    }
    const refreshToken = req.cookies?.refresh_token;
    if (refreshToken) {
        try {
            const payload = jwt.verify(refreshToken, refreshSecret);
            if (typeof payload.sub === 'string' && typeof payload.jti === 'string') {
                const cached = await redis.get(`refresh:${payload.jti}`);
                const authorExists = cached ? JSON.parse(cached).userId === payload.sub : await AuthorModel.exists({ _id: payload.sub });
                if (authorExists) {
                    const accessToken = jwt.sign({}, accessSecret, { subject: payload.sub, expiresIn: '5m' });
                    res.cookie('access_token', accessToken, { httpOnly: true, sameSite: 'lax', maxAge: 5 * 60 * 1000 });
                    res.redirect('/');
                    return;
                }
            }
        }
        catch { }
    }
    res.render('Login');
});
router.post('/', async (req, res) => {
    const { identity, password } = req.body;
    if (!identity?.trim() || !password) {
        res.status(400).json({ error: 'Username/email and password are required.' });
        return;
    }
    const normalized = identity.trim().toLowerCase();
    const author = await AuthorModel.findOne({
        $or: [{ username: normalized }, { email: normalized }]
    });
    if (!author || !(await bcrypt.compare(password, author.password))) {
        res.status(401).json({ error: 'Invalid username/email or password.' });
        return;
    }
    const refreshId = crypto.randomUUID();
    const userId = author._id.toString();
    const accessToken = jwt.sign({}, accessSecret, { subject: userId, expiresIn: '5m' });
    const refreshToken = jwt.sign({}, refreshSecret, { subject: userId, jwtid: refreshId, expiresIn: '10d' });
    await redis.set(`refresh:${refreshId}`, JSON.stringify({ userId }), { EX: 10 * 24 * 60 * 60 });
    res.cookie('access_token', accessToken, { httpOnly: true, sameSite: 'lax', maxAge: 5 * 60 * 1000 });
    res.cookie('refresh_token', refreshToken, { httpOnly: true, sameSite: 'lax', maxAge: 10 * 24 * 60 * 60 * 1000 });
    res.json({ accessToken, refreshToken });
});
router.post('/logout', async (req, res) => {
    const refreshToken = req.cookies?.refresh_token;
    if (refreshToken) {
        try {
            const payload = jwt.verify(refreshToken, refreshSecret);
            if (payload.jti)
                await redis.del(`refresh:${payload.jti}`);
        }
        catch { }
    }
    clearAuthCookies(res);
    res.redirect('/');
});
export default router;
//# sourceMappingURL=Login.js.map