import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { ProfileRepository } from '../profile/profile.repository';
import { TicketRepository } from './ticket.repository';

@Injectable()
export class TicketService {
  constructor(
    private readonly ticketRepository: TicketRepository,
    private readonly profileRepository: ProfileRepository,
  ) {}

  async create(payload: CreateTicketDto, userId: string) {
    const [statusId, typeId] = await Promise.all([
      this.ticketRepository.resolveStatusId(payload.statusId ?? 'open'),
      this.ticketRepository.resolveTypeId(payload.typeId ?? 'bug'),
    ]);
    const payloadTicket = {
      ...payload,
      userIdCreated: userId,
      statusId,
      typeId,
      description: payload.description ?? '',
    };
    const ticket = this.ticketRepository.create(payloadTicket);
    return this.ticketRepository.save(ticket);
  }

  async findAll(user: any) {
    const [profileRow] = await this.profileRepository.findProfileUser(user.id);
    const profileName = profileRow?.profile?.name ?? '';
    if (profileName !== 'admin') {
      return this.ticketRepository.findAllWithCreatorName(user.id?.toString());
    }
    return this.ticketRepository.findAllWithCreatorName();
  }

  async findTypes() {
    return this.ticketRepository.findTicketTypes();
  }

  async findOne(id: string) {
    const ticket = await this.ticketRepository.findOne({
      where: { id: id.toString() },
    });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }
    return ticket;
  }

  async update(id: string, payload: UpdateTicketDto) {
    const ticket = await this.findOne(id);
    const updates: any = { ...payload };
    if (payload.statusId !== undefined) {
      updates.statusId = await this.ticketRepository.resolveStatusId(
        payload.statusId,
      );
    }
    if (payload.typeId !== undefined) {
      updates.typeId = await this.ticketRepository.resolveTypeId(payload.typeId);
    }
    Object.assign(ticket, updates);
    return this.ticketRepository.save(ticket);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.ticketRepository.delete(id);
    return { deleted: true };
  }
}
