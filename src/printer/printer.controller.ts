import {
    Controller,
    Get,
    Post,
    Body,
    UploadedFile,
    UseInterceptors, Query,
} from '@nestjs/common';
import { PrinterService } from './printer.service';
import { ApiOkResponse, ApiOperation, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('printer')
export class PrinterController {
    constructor(private readonly printerService: PrinterService) {}

    @Get()
    @ApiOperation({ summary: 'Список принтеров', description: 'Возвращает список принтеров в системе' })
    @ApiOkResponse({ description: 'Список принтеров' })
    async getPrinters() {
        return this.printerService.listPrinters();
    }

    @Post('file')
    @UseInterceptors(FileInterceptor('file'))
    @ApiOperation({ summary: 'Печать PDF-файла', description: 'Загружаем готовый PDF и печатаем' })
    @ApiBody({ type: 'multipart/form-data' })
    async printUploadedFile(
        @UploadedFile() file: Express.Multer.File,
    ) {
        return this.printerService.printBuffer(file.buffer, file.originalname);
    }

    @Get('test-with-pdf-to-printer')
    @ApiOperation({
        summary: 'Печать тестового документа с библиоткеой pdf-to-printer',
        description: 'Печатает заранее подготовленный test.pdf',
    })
    printTest(@Query('printer') printer?: string) {
        return this.printerService.printTestDocument(printer);
    }

    @Get('test-with-ghostscript')
    @ApiOperation({
        summary: 'Печать тестового документа c Ghostscript',
        description: 'Печатает заранее подготовленный test.pdf',
    })
    printTestWithGhostscript(@Query('printer') printer?: string) {
        return this.printerService.printTestDocumentWithGhostscript(printer);
    }
}
