import { extname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { DocData } from './dto/upload.dto.js';
import { getStoragePath } from './upload.config.js';

@Injectable()
export class ContentManagerService implements OnModuleInit {
  private readonly logger = new Logger(ContentManagerService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await mkdir(getStoragePath(), { recursive: true });
  }

  async uploadDoc(docData: DocData, file: Express.Multer.File) {
    const docPath = join(
      getStoragePath(),
      `${randomUUID()}${extname(file.originalname).toLowerCase()}`,
    );

    await writeFile(docPath, file.buffer, { flag: 'wx' });

    try {
      return await this.prisma.contents.create({
        data: {
          docTitle: docData.title,
          docPath,
        },
      });
    } catch (error) {
      await unlink(docPath).catch(() => undefined);
      this.logger.error(`Failed to save uploaded document, removed "${docPath}"`);
      throw error;
    }
  }
}
