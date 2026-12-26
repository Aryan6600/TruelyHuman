import { Router } from "express";
import '../DB/Schema/AuthorSchema.js';
import '../DB/Schema/TypesSchema.js';
import ArticleModel from '../DB/Schema/ArticleSchema.js';
import jwt from 'jsonwebtoken';
import { redis } from '../DB/redis.js';
const router = Router();
router.get("/", async (req, res) => {
    const cacheKey = 'pages:index:articles';
    let articles;
    const cached = await redis.get(cacheKey);
    if (cached) {
        articles = JSON.parse(cached);
    }
    else {
        articles = await ArticleModel.find({}, { title: 1, date: 1, author: 1, subtitle: 1, slug: 1, article_type: 1, article_image: 1 })
            .populate('author', 'name')
            .populate('article_type', 'name')
            .sort({ date: -1 })
            .lean();
        await redis.set(cacheKey, JSON.stringify(articles), { EX: 300 });
    }
    let loggedIn = false;
    const accessToken = req.cookies?.access_token;
    if (accessToken && process.env.JWT_SECRET) {
        try {
            jwt.verify(accessToken, process.env.JWT_SECRET);
            loggedIn = true;
        }
        catch {
            loggedIn = false;
        }
    }
    res.render('Index', { articles, loggedIn });
});
export default router;
//# sourceMappingURL=Index.js.map