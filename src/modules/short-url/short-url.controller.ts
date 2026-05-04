import { 
  Controller, Get, Post, Body, Param, Delete, HttpCode, Res, Headers 
} from '@nestjs/common';
import { ShortUrlService } from './short-url.service';
import { ShortUrlDto } from './short-url.dto';
import { Response } from 'express';
import { 
  ApiTags, ApiOperation, ApiResponse, ApiParam, ApiHeader 
} from '@nestjs/swagger';

@ApiTags('Short URLs')
@Controller()
export class ShortUrlController {
  constructor(private readonly shortUrlService: ShortUrlService) {}

  @Post('short-url')
  @HttpCode(201)
  @ApiOperation({ summary: 'Cria uma URL encurtada' })
  @ApiResponse({ status: 201, description: 'URL encurtada criada com sucesso', type: ShortUrlDto })
  create(@Body() shortUrlDto: ShortUrlDto) {
    return this.shortUrlService.create(shortUrlDto);
  }

  @Get('short-url')
  @ApiOperation({ summary: 'Lista todas as URLs encurtadas' })
  @ApiResponse({ status: 200, description: 'Lista de URLs encurtadas', type: [ShortUrlDto] })
  findAll() {
    return this.shortUrlService.findAll();
  }

  @Get('r/:url')
  @HttpCode(302)
  @ApiOperation({ summary: 'Redireciona uma URL encurtada para sua origem' })
  @ApiParam({ name: 'url', description: 'Código curto da URL', example: 'abc123' })
  @ApiHeader({ name: 'ticket', description: 'Header de autorização simples', example: 'SHORT_URL' })
  @ApiResponse({ status: 302, description: 'Redireciona para a URL original' })
  async findOne(
    @Param('url') shortUrl: string,
    @Res() res: Response,
    @Headers('ticket') ticket: string,
  ): Promise<void> {
    if (ticket === 'SHORT_URL') {
      const url = await this.shortUrlService.findOne(shortUrl);
      return res.redirect(url[0]['origin']);
    } else {
      return res.redirect('/');
    }
  }

  @Delete('short-url/:id')
  @ApiOperation({ summary: 'Remove uma URL encurtada pelo ID' })
  @ApiParam({ name: 'id', description: 'ID da URL encurtada', example: 1 })
  @ApiResponse({ status: 200, description: 'URL encurtada removida com sucesso' })
  remove(@Param('id') id: string) {
    return this.shortUrlService.remove(+id);
  }
}
