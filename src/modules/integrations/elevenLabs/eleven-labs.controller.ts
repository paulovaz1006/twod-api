import { Controller, Post, Body, HttpCode, Get, Res } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { ElevenLabsService } from './eleven-labs.service';
import { ElevenLabsDto } from './eleven-labs.dto';
import { Response } from 'express';

@ApiTags('Eleven Labs')
@Controller('eleven-labs')
export class ElevenLabsController {
  constructor(private readonly elevenLabsService: ElevenLabsService) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Cria um texto em voz com IA' })
  @ApiBody({ type: ElevenLabsDto })
  @ApiResponse({
    status: 201,
    description: 'Áudio gerado com sucesso',
    schema: {
      example: {
        success: true,
        message: 'Áudio gerado',
        audio: '<binary/mp3 data ou stream>',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Requisição inválida' })
  // async create(@Body() elevenLabsDto: ElevenLabsDto) {
  //   return await this.elevenLabsService.create(elevenLabsDto);
  // }
  async generateAudio(@Body() dto: ElevenLabsDto, @Res() res: Response) {
    const audioBuffer = await this.elevenLabsService.create(dto);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Disposition': 'attachment; filename="output.mp3"',
    });

    res.send(audioBuffer);
  }

  @Get('voices')
  @ApiOperation({ summary: 'Lista todas as vozes disponíveis na Eleven Labs' })
  @ApiResponse({
    status: 200,
    description: 'Lista de vozes retornada com sucesso',
    schema: {
      example: [
        {
          voice_id: 'JBFqnCBsd6RMkjVDRZzb',
          name: 'Rachel',
          category: 'generated',
          labels: { gender: 'female', accent: 'american' },
        },
        {
          voice_id: 'EXAVITQu4vr4xnSDxMaL',
          name: 'Domi',
          category: 'generated',
          labels: { gender: 'male', accent: 'british' },
        },
      ],
    },
  })
  async getVoices() {
    return await this.elevenLabsService.listVoices();
  }
}
