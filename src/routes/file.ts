import { Router } from 'express';
import { uploadFile } from '../controllers/file';
import { upload } from '../middlewares/upload';
import authMiddleware from '../middlewares/auth';

const fileRoutes = Router();

fileRoutes.post(
  '/upload',
  authMiddleware,
  upload.single('file'),
  uploadFile,
);

export default fileRoutes;