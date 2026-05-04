import { Injectable } from '@nestjs/common';
import { MetaToken } from 'src/entities/meta.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class MetaRepository extends Repository<MetaToken> {
  constructor(private dataSource: DataSource) {
    super(MetaToken, dataSource.createEntityManager());
  }
}
