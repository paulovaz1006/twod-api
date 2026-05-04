import { Injectable } from '@nestjs/common';
import { ExtractRepository } from './extract.repository';

@Injectable()
export class ExtractService {
  constructor(private readonly extractRepository: ExtractRepository) {}

  async getExtract(investorId: number) {
    return this.extractRepository.getExtract(investorId);
  }
}
