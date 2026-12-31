import { Router } from "express";
import mongoose from 'mongoose';
import ArticleModel from '../DB/Schema/ArticleSchema.js';
import AuthorModel from '../DB/Schema/AuthorSchema.js';
import TypesModel from '../DB/Schema/TypesSchema.js';
import { redis } from '../DB/redis.js';
const router = Router();
router.get("/:articleSlug", async (req, res) => {
    const { articleSlug } = req.params;
    if (typeof articleSlug !== 'string') {
        res.status(404).render('404');
        return;
    }
    const authorsCache = await redis.get('writer:authors');
    const typesCache = await redis.get('writer:types');
    const [authors, types] = await Promise.all([
        authorsCache ? JSON.parse(authorsCache) : AuthorModel.find().sort({ name: 1 }).lean(),
        typesCache ? JSON.parse(typesCache) : TypesModel.find().sort({ name: 1 }).lean()
    ]);
    if (!authorsCache)
        await redis.set('writer:authors', JSON.stringify(authors), { EX: 300 });
    if (!typesCache)
        await redis.set('writer:types', JSON.stringify(types), { EX: 300 });
    const article = await ArticleModel.findOne({ slug: articleSlug })
        .populate('author')
        .populate('article_type', 'name')
        .lean();
    if (!article) {
        res.status(404).render('404');
        return;
    }
    console.log('Rendering Edit page for article:', article.title);
    res.render('Edit', { authors, types, article });
});
router.post("/", async (req, res) => {
    try {
        const { title, subtitle, body, slug, author, article_type, article_image } = req.body;
        if (!title?.trim() || !body?.trim() || !author || !article_type || !slug?.trim()) {
            res.status(400).json({ error: 'Title, body, slug, author, and article type are required.' });
            return;
        }
        if (!mongoose.isValidObjectId(author) || !mongoose.isValidObjectId(article_type)) {
            res.status(400).json({ error: 'Invalid author or article type.' });
            return;
        }
        const [authorExists, typeExists] = await Promise.all([
            AuthorModel.exists({ _id: author }),
            TypesModel.exists({ _id: article_type })
        ]);
        if (!authorExists || !typeExists) {
            res.status(400).json({ error: 'Author or article type no longer exists.' });
            return;
        }
        const imageUrl = article_image?.trim() || '';
        if (imageUrl) {
            try {
                const parsedUrl = new URL(imageUrl);
                if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
                    res.status(400).json({ error: 'Article image must be an http or https URL.' });
                    return;
                }
            }
            catch {
                res.status(400).json({ error: 'Article image must be a valid URL.' });
                return;
            }
        }
        const article = await ArticleModel.findOneAndUpdate({ slug: slug?.trim() }, {
            title: title.trim(),
            subtitle: subtitle?.trim() || '',
            body,
            slug: slug?.trim(),
            author,
            article_type,
            article_image: imageUrl,
        }, { new: true });
        await redis.del('pages:index:articles');
        await redis.del(`pages:reader:${slug?.trim()}`);
        res.status(201).json({ slug: article?.slug });
    }
    catch (error) {
        if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
            res.status(409).json({ error: 'A slug already exists. Please choose another.' });
            return;
        }
        console.error(error);
        res.status(500).json({ error: 'Unable to Edit article.' });
    }
});
export default router;
//# sourceMappingURL=Editor.js.map