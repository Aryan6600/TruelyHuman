import { Router } from "express";
import ArticleModel from '../DB/Schema/ArticleSchema.js';
import { redis } from '../DB/redis.js';
const router = Router();
router.get("/:slug", async (req, res) => {
    const slug = req.params.slug;
    if (typeof slug !== 'string') {
        res.status(404).render('Reader', { article: null });
        return;
    }
    const cacheKey = `pages:reader:${slug}`;
    const cached = await redis.get(cacheKey);
    let article = cached ? JSON.parse(cached) : null;
    // Index cards and partial/legacy cache entries do not contain a usable body.
    // Treat those entries as cache misses and load the complete reader document.
    if (!article || typeof article.body !== 'string' || article.body.trim().length === 0) {
        article = await ArticleModel.findOne({ slug })
            .populate('author')
            .populate('article_type', 'name')
            .lean();
        if (article) {
            await redis.set(cacheKey, JSON.stringify(article), { EX: 300 });
        }
        else if (cached) {
            await redis.del(cacheKey);
        }
    }
    if (!article) {
        res.status(404).render('Reader', { article: null });
        return;
    }
    res.render('Reader', { article });
});
export default router;
//# sourceMappingURL=Reader.js.map