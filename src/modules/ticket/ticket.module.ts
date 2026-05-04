import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ProfileModule } from '../profile/profile.module';
import { TicketController } from './ticket.controller';
import { TicketRepository } from './ticket.repository';
import { TicketService } from './ticket.service';

@Module({
  imports: [AuthModule, ProfileModule],
  controllers: [TicketController],
  providers: [TicketService, TicketRepository],
})
export class TicketModule {}
