/**
 * Python Facial Service Module
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PythonFacialService } from './python-facial.service';

@Module({
  imports: [ConfigModule],
  providers: [PythonFacialService],
  exports: [PythonFacialService],
})
export class PythonFacialModule {}


