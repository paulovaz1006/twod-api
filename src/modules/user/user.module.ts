import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserRepository } from './user.repository';
import { UserService } from './user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { ProfileModule } from '../profile/profile.module';
import { AuthModule } from '../auth/auth.module';
import { SharedModule } from 'src/common/shared/shared.module';
import { InfoUserRepository } from './infoUser.repository';
import { InfoUser } from 'src/entities/info-user.entity';
import { SitesModule } from '../sites/sites.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, InfoUser]), ProfileModule, AuthModule, SharedModule, SitesModule],
  providers: [UserService, UserRepository, InfoUserRepository],
  controllers: [UserController],
  exports: [UserService, UserRepository, InfoUserRepository],
})
export class UserModule {}
