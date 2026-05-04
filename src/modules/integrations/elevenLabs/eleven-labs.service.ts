import { Injectable } from '@nestjs/common';
import { ElevenLabsDto } from './eleven-labs.dto';
import { ElevenLabsClient, play } from '@elevenlabs/elevenlabs-js';
import { writeFileSync } from 'fs';

@Injectable()
export class ElevenLabsService {
  private elevenlabs: ElevenLabsClient;
  private arrListVoices = {}
 
  constructor() {
    this.elevenlabs = new ElevenLabsClient();
  }
  async create(elevenLabsDto: ElevenLabsDto) {
    const { text, languageCode, voiceId } = elevenLabsDto;

    const stream = await this.elevenlabs.textToSpeech.convert( voiceId, {
      text,
      modelId: "eleven_multilingual_v2",
      outputFormat: 'mp3_44100_128',
      languageCode,
    });

    // converter ReadableStream -> Buffer
    const reader = stream.getReader();
    const chunks: Uint8Array[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }

    const audioBuffer = Buffer.concat(chunks.map(c => Buffer.from(c)));

    // salvar em arquivo
    writeFileSync('output.mp3', audioBuffer);

    // ou retornar para o client
    return audioBuffer;
  }

  
  groupVoices(voices) {
      for(let i = 0; i < voices.length; i++) {
          const curr = voices[i];

          for (let j = 0; j < curr.verifiedLanguages.length; j++) {
              const currLang = curr.verifiedLanguages[j];
              const currLocale = currLang.locale;

              if (!this.arrListVoices[currLocale]) {
                  this.arrListVoices[currLocale] = [];
              }

              this.arrListVoices[currLocale].push(currLang)
          }
      }

      return this.arrListVoices;
    }

  async listVoices() {
    const voices = await this.elevenlabs.voices.getAll();
    // const listVoices = this.groupVoices(voices.voices);
    return voices;
  }
}
