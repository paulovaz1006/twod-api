import { Injectable } from '@nestjs/common';
import { FeatureFlagsRepository } from './featureFlags.repository';


@Injectable()
export class FeatureFlagsService {
  constructor(
    private readonly featureFlagsRepository: FeatureFlagsRepository,
  ) {}

  async create(payload) {
    await this.featureFlagsRepository.save(payload)
  }

  async update(id, payload) {
    const feature = await this.featureFlagsRepository.findOneBy({ id });

    if (!feature) {
      throw new Error(`Feature flag with id "${id}" not found`);
    }

    // Atualiza apenas campos permitidos
    feature.enabled = payload.enabled;

    await this.featureFlagsRepository.save(feature);

    return feature;
  }

  async list() {
    const result = await this.featureFlagsRepository
      .createQueryBuilder('f')
      .select(['f.name', 'f.enabled'])
      .getRawMany();

    const mapped = result.reduce((acc, curr) => {
      acc[curr.f_name] = curr.f_enabled;
      return acc;
    }, {});

    return mapped;
  }

}