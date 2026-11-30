import { BadRequestException } from '@nestjs/common';
import { basename, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { ALLOWED_EXTENSIONS } from './upload.config.js';

const MAX_TITLE_LENGTH = 255;

export function validateDocTitle(title: unknown): string {
  if (typeof title !== 'string') {
    throw new BadRequestException('Title must be a string.');
  }

  const trimmed = title.trim();

  if (trimmed.length === 0) {
    throw new BadRequestException('Title is required.');
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    throw new BadRequestException(
      `Title must be at most ${MAX_TITLE_LENGTH} characters.`,
    );
  }

  return trimmed;
}

export function buildStoredFileName(originalName: string): string {
  const extension = extname(basename(originalName)).toLowerCase();

  if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(extension)) {
    throw new BadRequestException(
      `Unsupported file type. Allowed extensions: ${ALLOWED_EXTENSIONS.join(', ')}`,
    );
  }

  return `${randomUUID()}${extension}`;
}