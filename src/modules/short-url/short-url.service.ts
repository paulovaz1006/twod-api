import { Injectable } from '@nestjs/common';
import { ShortUrlDto } from './short-url.dto';
import { ShortUrlRepository } from './short-url.repository';

@Injectable()
export class ShortUrlService {
  constructor(private readonly repository: ShortUrlRepository) {}

  private generateCode(length = 6): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';
    for (let i = 0; i < length; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async create(shortUrlDto: ShortUrlDto) {
    const { origin } = shortUrlDto;
   
    const shortUrl = this.generateCode();
    let shortExist = true;

    while(shortExist) {
      const findShort = await this.repository.findBy({shortUrl})
      if (!findShort.length) shortExist = false;
    }

    const payload = {
      origin,
      shortUrl
    }
    await this.repository.save(payload);
    return await this.repository.findBy({
      shortUrl
    });
  }

  async findAll() {
    return await this.repository.find();
  }

  async findOne(shortUrl: string) {
    return await this.repository.findBy({
      shortUrl:shortUrl
    });
  }

  async remove(id: number) {
    return await this.repository.delete(id);
  }
}
