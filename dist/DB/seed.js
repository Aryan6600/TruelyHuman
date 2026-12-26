import AuthorModel from './Schema/AuthorSchema.js';
import ArticleModel from './Schema/ArticleSchema.js';
import TypesModel from './Schema/TypesSchema.js';
import { ConnectDB } from './db.js';
import bcrypt from 'bcryptjs';
async function seed() {
    await ConnectDB();
    const authors = await Promise.all([
        AuthorModel.findOneAndUpdate({ name: 'Theo Williams' }, {
            name: 'Theo Williams',
            bio: 'Essayist covering science, design, and the surprising systems behind modern work.',
            profile_image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e',
            tags: ['science', 'design'],
            username: 'theo',
            email: 'theo@truelyhuman.test',
            password: await bcrypt.hash('password123', 12)
        }, { upsert: true, new: true, setDefaultsOnInsert: true }),
        AuthorModel.findOneAndUpdate({ name: 'Theo Williams' }, {
            name: 'Theo Williams',
            bio: 'Essayist covering science, design, and the surprising systems behind modern work.',
            profile_image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e',
            tags: ['science', 'design'],
            username: 'theo',
            email: 'theo@truelyhuman.test',
            password: await bcrypt.hash('password123', 12)
        }, { upsert: true, new: true, setDefaultsOnInsert: true }),
    ]);
    const types = await Promise.all(['Essay', 'Reflection', 'Travel'].map((name) => TypesModel.findOneAndUpdate({ name }, { name }, { upsert: true, new: true, setDefaultsOnInsert: true })));
    const articles = [
        {
            title: 'The Quiet Architecture of Attention',
            subtitle: 'How small environments shape the way we think.',
            body: 'Attention is not simply a resource we spend. It is a pattern continually shaped by rooms, screens, routines, and the people around us. A quieter technology culture may begin not with stricter rules, but with better-designed places to think.',
            slug: 'quiet-architecture-of-attention',
            author: authors[0]?._id,
            article_type: types[0]?._id
        },
        {
            title: 'Why Slow Tools Make Better Ideas',
            subtitle: 'A case for software that leaves room for reflection.',
            body: 'Fast tools reward immediate action, yet many good ideas need an interval in which they can be questioned. The best creative tools offer enough speed to stay fluid while protecting a little friction for judgement.',
            slug: 'slow-tools-better-ideas',
            author: authors[1]?._id,
            article_type: types[1]?._id
        },
        {
            title: 'Notes from a Three-Day Walk',
            subtitle: 'What becomes visible when the pace changes.',
            body: 'A long walk changes the scale of a problem. Cities become sequences of streets, decisions become distances, and time returns to its natural unit: the next step. A few observations on pace, curiosity, and noticing.',
            slug: 'notes-from-a-three-day-walk',
            author: authors[0]?._id,
            article_type: types[2]?._id
        }
    ];
    for (const article of articles) {
        await ArticleModel.findOneAndUpdate({ slug: article.slug }, { ...article, date: new Date() }, { upsert: true, new: true, setDefaultsOnInsert: true });
    }
    console.log(`Seeded ${authors.length} authors, ${types.length} types, and ${articles.length} articles.`);
    console.log("Seeded users.");
    process.exit(0);
}
seed().catch((error) => {
    console.error(error);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map