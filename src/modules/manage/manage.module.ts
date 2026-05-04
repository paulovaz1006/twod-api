import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ManageController } from './manage.controller';
import { ManageService } from './manage.service';
import { ManageRepository } from './manage.repository';
import { User } from 'src/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [ManageController],
  providers: [ManageService, ManageRepository],
  exports: [ManageService],
})
export class ManageModule {}
