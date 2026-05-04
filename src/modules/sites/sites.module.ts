import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SitesService } from './sites.service';
import { SitesRepository } from './sites.repository';
import { WordPressPluginsService } from './wordpress-plugins.service';
import { ActiveViewModule } from '../integrations/active-view/active-view.module';
import { SitesController } from './sites.controller';
import { AuthModule } from '../auth/auth.module';
import { Sites } from 'src/entities/sites.entity';
import { User } from 'src/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sites, User]),
    HttpModule,
    ActiveViewModule,
    AuthModule,
  ],
  controllers: [SitesController],
  providers: [SitesService, SitesRepository, WordPressPluginsService],
  exports: [SitesService, SitesRepository],
})
export class SitesModule {}
