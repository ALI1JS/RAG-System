import 'dotenv/config';
import { BadRequestException } from '@nestjs/common';
import { extname, resolve } from 'node:path';

export const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const ALLOWED_EXTENSIONS = ['.pdf', '.txt', '.md', '.csv', '.json', '.docx'] as const;

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'text/x-markdown',
  'application/json',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const ALLOWED_FILE_TYPE_PATTERN =
  /^(application\/pdf|text\/(plain|markdown|x-markdown|csv)|application\/json|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/;

export function getStoragePath(): string {
  const storagePath = process.env.STORAGE_PATH?.trim();

  if (!storagePath) {
    throw new Error('STORAGE_PATH is not set. Set it to the upload directory.');
  }

  return resolve(process.cwd(), storagePath);
}

export function documentFileFilter(
  _request: unknown,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
): void {
  const extension = extname(file.originalname).toLowerCase();
  const isAllowedExtension = (ALLOWED_EXTENSIONS as readonly string[]).includes(extension);
  const isAllowedMimeType =
    (ALLOWED_MIME_TYPES as readonly string[]).includes(file.mimetype) ||
    file.mimetype === 'application/octet-stream';

  if (!isAllowedExtension || !isAllowedMimeType) {
    callback(
      new BadRequestException(
        `Unsupported file type. Allowed extensions: ${ALLOWED_EXTENSIONS.join(', ')}`,
      ),
      false,
    );
    return;
  }

  callback(null, true);
}
