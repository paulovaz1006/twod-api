import { Module } from '@nestjs/common';
import { FetchApi } from './fetchApi';
import { EnviromentsModule } from 'src/modules/enviroments/enviroments.module';

@Module({
 imports: [EnviromentsModule],
  controllers: [],
  providers: [FetchApi],
  exports: [FetchApi],
})
export class SharedModule {}
