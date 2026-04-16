/// <reference path="./types/express.d.ts" />
import express, { Express } from 'express';
import fs from 'fs';
import path from 'path';
import { PORT } from './secrets';
import rootRouter from './routes';
import { errorMiddleware } from './middlewares/errors';
import { prismaClient } from './prisma';

const app: Express = express();
app.use(express.json());

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use('/api', rootRouter);
app.use(errorMiddleware);

app.use('/uploads', express.static(uploadDir));

app.listen(PORT || 3000, () => {
  console.log(`Server is running on port ${PORT || 3000}`);
});  