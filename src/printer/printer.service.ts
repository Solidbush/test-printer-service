import {Injectable, Logger} from '@nestjs/common';
import { print, getPrinters } from 'pdf-to-printer';
import * as fs from 'fs';
import * as path from 'path';
import * as child_process from "child_process";

@Injectable()
export class PrinterService {
    private readonly logger = new Logger(PrinterService.name);

    async printFile(filePath: string, printerName?: string) {
        const options = printerName ? { printer: printerName } : {};
        return print(filePath, options);
    }

    async printFileWithGhostscript(filePath: string, printerName?: string) {
        const printer = printerName ?? 'Microsoft Print to PDF';
        this.logger.log(`Отправляем на печать через Ghostscript: ${printer}`);

        const cmd = `gswin64c -dBATCH -dNOPAUSE -sDEVICE=mswinpr2 -sOutputFile="%printer%${printer}" "${filePath}"`;

        try {
            child_process.execSync(cmd, { stdio: 'inherit' });
            this.logger.log('Печать завершена успешно');
        } catch (err) {
            this.logger.error('Ошибка печати через Ghostscript', err);
            throw new Error(`Ghostscript print failed: ${err.message}`);
        }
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

    async printTestDocumentWithGhostscript(printerName?: string) {
        const testFile = path.join(process.cwd(), 'assets', 'test.pdf');

        if (!fs.existsSync(testFile)) {
            this.logger.error(`Файл не найден: ${testFile}`);
            throw new Error(`Файл test.pdf отсутствует в папке assets`);
        }

        this.logger.log(`Печатаем тестовый документ: ${testFile}`);
        await this.printFileWithGhostscript(testFile, printerName);

        return {
            status: 'ok',
            file: testFile,
            printer: printerName ?? 'по умолчанию',
        };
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
