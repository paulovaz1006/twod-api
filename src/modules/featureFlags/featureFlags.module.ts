import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeatureFlagsController } from './featureFlags.controller';
import { FeatureFlagsRepository } from './featureFlags.repository';
import { FeatureFlagsService } from './featureFlags.service';
import { FeatureFlags } from 'src/entities/feature-flags.entity';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default_secret',
      signOptions: { expiresIn: '1d' },
    }),
    TypeOrmModule.forFeature([FeatureFlags]),
  ],
  controllers: [FeatureFlagsController],
  providers: [FeatureFlagsRepository, FeatureFlagsService],
  exports: [FeatureFlagsRepository, FeatureFlagsService]
})
export class FeatureFlagsModule {}
