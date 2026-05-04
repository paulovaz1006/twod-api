import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt/jwt-auth.guards';
import { FeatureFlagsService } from './featureFlags.service';

@Controller("/feature-flags")
export class FeatureFlagsController {
  constructor(private readonly featureFlags: FeatureFlagsService) {}

  @Post()
  async create(@Body() payload) {
    return await this.featureFlags.create(payload);
  }

   @Patch('/:id')
  async update(@Param('id') id: string, @Body() payload: any) {
    return await this.featureFlags.update(id, payload);
  }

  @Get("/list") 
  async list() {
    return await this.featureFlags.list();
  }
}
