import { Injectable } from "@nestjs/common";
import { ProfileRepository } from "./profile.repository";

@Injectable()
export class ProfileService {
   constructor(private readonly profileRepository: ProfileRepository) {}
  async getUser(idUser: string) {
    return await this.profileRepository.findProfileUser(Number(idUser))    
  }
}