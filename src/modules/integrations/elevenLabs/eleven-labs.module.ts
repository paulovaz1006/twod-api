import { Module } from '@nestjs/common';
import { ElevenLabsController } from './eleven-labs.controller';
import { ElevenLabsService } from './eleven-labs.service';

@Module({
  controllers: [ElevenLabsController],
  providers: [ElevenLabsService],
})

export class ElevenLabsModule {}
