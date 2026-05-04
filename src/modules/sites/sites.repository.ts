import { Injectable } from '@nestjs/common';
import { Sites } from 'src/entities/sites.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class SitesRepository extends Repository<Sites> {
  constructor(private dataSource: DataSource) {
    super(Sites, dataSource.createEntityManager());
  }
}
