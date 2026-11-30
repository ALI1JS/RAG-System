import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import multer from 'multer';
import { documentFileFilter, MAX_FILE_SIZE } from './upload.config.js';

export const DOCUMENT_UPLOAD_FIELD = 'file' as const;

const documentUploadStorage = multer.diskStorage({
  destination: (_request, _file, callback) => {
    callback(null, tmpdir());
  },
  filename: (_request, _file, callback) => {
    callback(null, randomUUID());
  },
});

export const documentUploadMulterOptions: MulterOptions = {
  storage: documentUploadStorage,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
  fileFilter: documentFileFilter,
};