import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ContentManagerController } from './content-manager.controller.js';
import { ContentManagerService } from './content-manager.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [ContentManagerController],
  providers: [ContentManagerService],
})
export class ContentManagerModule {}
