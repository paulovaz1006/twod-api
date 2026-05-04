import { Module } from '@nestjs/common';
import { EnviromentsService } from './enviroments.service';

@Module({
  imports: [],
  controllers: [],
  providers: [EnviromentsService],
  exports: [EnviromentsService],
})
export class EnviromentsModule {}
