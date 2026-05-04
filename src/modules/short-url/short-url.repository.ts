import { Injectable } from '@nestjs/common';
import { ShortUrl } from 'src/entities/short-url.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class ShortUrlRepository extends Repository<ShortUrl> {
  constructor(private dataSource: DataSource) {
    super(ShortUrl, dataSource.createEntityManager());
  }
}
