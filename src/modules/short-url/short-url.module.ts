import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ShortUrlService } from './short-url.service';
import { ShortUrlController } from './short-url.controller';
import { ShortUrlRepository } from './short-url.repository';

@Module({
  controllers: [ShortUrlController],
  providers: [ShortUrlService, ShortUrlRepository],
})

export class ShortUrlModule {}
