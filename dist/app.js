import express from 'express';
import { config } from 'dotenv';
import cookieParser from 'cookie-parser';
import IndexPage from './Routes/Index.js';
import ReaderPage from './Routes/Reader.js';
import WriterPage from './Routes/Writer.js';
import EditorPage from './Routes/Editor.js';
import LoginPage from './Routes/Login.js';
import LogoutPage from './Routes/Logout.js';
import { requireAuth } from './Middlewares/auth.js';
import { ConnectDB } from './DB/db.js';
import { ConnectRedis } from './DB/redis.js';
import { fileURLToPath } from 'node:url';
import { apiRateLimiter } from './Middlewares/rateLimit.js';
config();
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set('view engine', 'ejs');
app.set('views', './views');
app.use('/static', express.static(fileURLToPath(new URL('../static/', import.meta.url))));
app.use(apiRateLimiter);
const PORT = Number(process.env.PORT);
if (!PORT) {
    throw new Error("PORT not configured in .env");
}
app.use("/", IndexPage);
app.use('/read', ReaderPage);
app.use('/login', LoginPage);
app.use('/logout', LogoutPage);
app.use('/write', requireAuth, WriterPage);
app.use('/editor', requireAuth, EditorPage);
async function runServer() {
    await Promise.all([ConnectDB(), ConnectRedis()]);
    app.listen(PORT, () => {
        console.log(`Running server on http://localhost:${PORT}`);
    });
}
runServer();
//# sourceMappingURL=app.js.map