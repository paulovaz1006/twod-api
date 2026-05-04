import { TextToSpeechRequest, TextToSpeechConvertRequestOutputFormat } from '@elevenlabs/elevenlabs-js/api';
import { ApiProperty } from '@nestjs/swagger';

export class ElevenLabsDto {
  @ApiProperty({
    example: 'The first move is what sets everything in motion.',
  })
  text: string;

  @ApiProperty({
    example: 'eleven_multilingual_v2',
  })
  modelId: string;
  languageCode: string;
  voiceId: string;
  outputFile?: TextToSpeechConvertRequestOutputFormat | undefined;
}