import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { MailService } from './mail.service';
import { EmailDTO } from 'src/modules/user/email.dto';

@Controller('/notify/sendEmail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Post()
  @HttpCode(201)
  async create(@Body() payload: EmailDTO) {
    this.mailService.sendEmail(payload)
    return "email enviado"
  }
}
