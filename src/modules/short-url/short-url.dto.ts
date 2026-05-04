import { ApiProperty } from '@nestjs/swagger';

export class ShortUrlDto {
  @ApiProperty({
    example: 'https://google.com',
    description: 'URL original que será encurtada',
  })
  origin: string;

  @ApiProperty({
    example: 'abc123',
    description: 'Código curto gerado para a URL',
  })
  shortUrl: string;
}
