import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, unlink } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { BadRequestException, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ContentListItem } from './dto/content-list-item.dto.js';
import type { DocData } from './dto/upload.dto.js';
import { getStoragePath, resolveStoredDocPath } from './upload.config.js';
import { buildStoredFileName } from './upload.validators.js';

@Injectable()
export class ContentManagerService implements OnModuleInit {
  private readonly logger = new Logger(ContentManagerService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await mkdir(getStoragePath(), { recursive: true });
  }

  async listContents(): Promise<ContentListItem[]> {
    const rows = await this.prisma.contents.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, docTitle: true, docPath: true },
    });

    return rows.map((row) => ({
      id: row.id,
      title: row.docTitle,
      path: row.docPath,
    }));
  }

  async uploadDoc(docData: DocData, file: Express.Multer.File) {
    const storedFileName = buildStoredFileName(file.originalname);
    const absolutePath = resolveStoredDocPath(storedFileName);

    await this.storeFileFromUpload(file, absolutePath);

    try {
      return await this.prisma.contents.create({
        data: {
          docTitle: docData.title,
          docPath: storedFileName,
        },
      });
    } catch (error) {
      await unlink(absolutePath).catch(() => undefined);
      this.logger.error(
        `Failed to save uploaded document, removed "${storedFileName}"`,
      );
      throw error;
    }
  }

  private async storeFileFromUpload(
    file: Express.Multer.File,
    destinationPath: string,
  ): Promise<void> {
    const source = this.createUploadReadStream(file);

    try {
      await pipeline(source, createWriteStream(destinationPath, { flags: 'wx' }));
    } finally {
      if (file.path) {
        await unlink(file.path).catch(() => undefined);
      }
    }
  }

  private createUploadReadStream(file: Express.Multer.File): Readable {
    if (file.path) {
      return createReadStream(file.path);
    }

    if (file.buffer) {
      return Readable.from(file.buffer);
    }

    throw new BadRequestException('Uploaded file is missing readable content.');
  }
}