import { Module } from '@nestjs/common';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt/jwt.strategy';
import { ProfileModule } from '../profile/profile.module';
import { EnviromentsModule } from '../enviroments/enviroments.module';
import { User } from 'src/entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthRepository } from './auth/auth.repository';
import { JwtAuthGuard } from './jwt/jwt-auth.guards';
import { TokenService } from './jwt/token.service';
import { InvestorModule } from '../investor/investor.module';
import { GoogleStrategy } from './google/googleStrategy.service';
import { InfoUserRepository } from '../user/infoUser.repository';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default_secret',
      signOptions: { expiresIn: '1d' },
    }),
    ProfileModule,
    TypeOrmModule.forFeature([User]),
    InvestorModule,
    EnviromentsModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokenService,
    JwtStrategy,
    AuthRepository,
    JwtAuthGuard,
    GoogleStrategy,
    // Inject InfoUserRepository
    InfoUserRepository,
  ],
  exports: [
    AuthService,
    TokenService,
    AuthRepository,
    JwtAuthGuard,
    JwtStrategy,
  ],
})
export class AuthModule {}
