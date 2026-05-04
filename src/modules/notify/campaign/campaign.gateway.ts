import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { NotifyService } from './campaign.service';

@WebSocketGateway({
  cors: {
    origin: '*', // ajuste conforme sua segurança
  },
})
export class NotifyGateway {
  constructor(private readonly notifyService: NotifyService) {}

  @WebSocketServer()
  server: Server;

  @SubscribeMessage('notify/campaign')
  async handleNotify(@MessageBody() payload: any) {

    const result = await this.notifyService.getNotify(payload);

    this.server.emit('notification', { status: 'processed', result });
  }
}
