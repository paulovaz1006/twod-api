import { Injectable } from '@nestjs/common';
import { FeatureFlags } from 'src/entities/feature-flags.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class FeatureFlagsRepository extends Repository<FeatureFlags> {
  constructor(private dataSource: DataSource) {
    super(FeatureFlags, dataSource.createEntityManager());
  }
}
