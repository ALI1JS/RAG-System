import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  DOCUMENT_UPLOAD_FIELD,
  documentUploadMulterOptions,
} from './multer.config.js';
import {
  ALLOWED_FILE_TYPE_PATTERN,
  MAX_FILE_SIZE,
} from './upload.config.js';
import { uploadDocSchema } from './dto/upload.dto.js';
import type { DocData } from './dto/upload.dto.js';
import { ContentManagerService } from './content-manager.service.js';


@Controller('content-manager')
export class ContentManagerController {
  constructor(private readonly contentManager: ContentManagerService) {}

  @Get()
  listContents() {
    return this.contentManager.listContents();
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor(DOCUMENT_UPLOAD_FIELD, documentUploadMulterOptions),
  )
  async uploadDoc(
    @Body({ schema: uploadDocSchema }) docData: DocData,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE }),
          new FileTypeValidator({
            fileType: ALLOWED_FILE_TYPE_PATTERN,
            fallbackToMimetype: true,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.contentManager.uploadDoc(docData, file);
  }
}