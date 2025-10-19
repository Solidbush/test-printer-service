import {Injectable, Logger} from '@nestjs/common';
import { print, getPrinters } from 'pdf-to-printer';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PrinterService {
    private readonly logger = new Logger(PrinterService.name);

    async printFile(filePath: string, printerName?: string) {
        const options = printerName ? { printer: printerName } : {};
        return print(filePath, options);
    }

    async listPrinters() {
        return getPrinters();
    }

    async printBuffer(buffer: Buffer, fileName: string, printerName?: string) {
        const tmpPath = path.join(process.cwd(), 'tmp', fileName);
        fs.mkdirSync(path.dirname(tmpPath), { recursive: true });
        fs.writeFileSync(tmpPath, buffer);

        try {
            await this.printFile(tmpPath, printerName);
        } finally {
            fs.unlinkSync(tmpPath);
        }
    }

    async printTestDocument(printerName?: string) {
        const testFile = path.join(process.cwd(), 'assets', 'test.pdf');

        if (!fs.existsSync(testFile)) {
            this.logger.error(`Файл не найден: ${testFile}`);
            throw new Error(`Файл test.pdf отсутствует в папке assets`);
        }

        this.logger.log(`Печатаем тестовый документ: ${testFile}`);
        await this.printFile(testFile, printerName);

        return {
            status: 'ok',
            file: testFile,
            printer: printerName ?? 'по умолчанию',
        };
    }
}
