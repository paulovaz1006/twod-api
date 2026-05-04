import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import Mailgun from 'mailgun.js';
const FormData = require('form-data'); // ✅ importante: use require, não import
import { EmailDTO } from 'src/modules/user/email.dto';

@Injectable()
export class MailService {
  private mg: ReturnType<Mailgun['client']>;
  private domain: string;

  constructor(private readonly jwtService: JwtService) {
    const mailgun = new Mailgun(FormData);
    this.mg = mailgun.client({
      username: 'api',
      key: process.env.MAILGUN_API_KEY || '',
      url: process.env.MAILGUN_URL || 'https://api.mailgun.net',
    });

    this.domain = process.env.MAILGUN_DOMAIN || '';
  }

  async generateToken(payload: any): Promise<string> {
    return await this.jwtService.signAsync(payload);
  }

  async sendEmail(payload: EmailDTO) {
    const { name, to, profile, userManager } = payload;

    const token = await this.generateToken({
      name,
      email: to,
      profile,
      isActive: false,
      userManager,
    });

    const registerUrl = `${process.env.APP_URL}/register?token=${token}`;

    const subject = 'Convite para registrar na TwoD Painel!';
    const text = `Olá ${name},\n\nVocê foi convidado para registrar-se no painel TwoD.\nClique no link abaixo para concluir seu cadastro:\n${registerUrl}\n\nAtt,\nEquipe TwoD`;

    try {
      const response = await this.mg.messages.create(this.domain, {
        from: `TwoD Painel <postmaster@${this.domain}>`,
        to: [to],
        subject,
        text,
      });

      return response;
    } catch (error) {
      throw error;
    }
  }
}
