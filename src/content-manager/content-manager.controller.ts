import { Body, Controller, FileTypeValidator, MaxFileSizeValidator, ParseFilePipe, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ALLOWED_FILE_TYPE_PATTERN, documentFileFilter, MAX_FILE_SIZE } from './upload.config.js';
import { DocData } from './dto/upload.dto.js';
import { ContentManagerService } from './content-manager.service.js';

@Controller('content-manager')
export class ContentManagerController {
     
    constructor(
        private readonly contentManager: ContentManagerService
    ){}

    @Post('upload')
    @UseInterceptors(
        FileInterceptor('file', {
            limits: { fileSize: MAX_FILE_SIZE, files: 1 },
            fileFilter: documentFileFilter,
        }),
    )
    async uploadDoc(
        @Body({ schema: uploadDocSchema }) docData: DocData,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE, errorMessage: `...` }),
                    new FileTypeValidator({
                        fileType: ALLOWED_FILE_TYPE_PATTERN,
                        fallbackToMimetype: true,
                        errorMessage: `...`,
                    }),
                ],
            }),
        )
        file: Express.Multer.File,
    ) {
        return this.contentManager.uploadDoc(docData, file);
    }
}
