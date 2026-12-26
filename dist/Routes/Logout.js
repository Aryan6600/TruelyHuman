import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { config } from 'dotenv';
import { redis } from '../DB/redis.js';
import { clearAuthCookies } from '../Middlewares/auth.js';
config();
const router = Router();
const refreshSecret = process.env.REFRESH_JWT_SECRET;
if (!refreshSecret) {
    throw new Error('REFRESH_JWT_SECRET must be configured');
}
router.post('/', async (req, res) => {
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
//# sourceMappingURL=Logout.js.map