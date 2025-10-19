import { Module } from '@nestjs/common';
import {PrinterModule} from "./printer/printer.module";
import {PrinterController} from "./printer/printer.controller";
import {PrinterService} from "./printer/printer.service";

@Module({
  imports: [PrinterModule],
  controllers: [PrinterController],
  providers: [PrinterService],
})
export class AppModule {}
