import { Controller, Get, Query } from '@nestjs/common';
import { ManageService } from './manage.service';

@Controller('managers')
export class ManageController {
  constructor(private readonly manageService: ManageService) {}

  @Get('list-all')
  async listManagers(@Query('userId') userId?: string) {
    const userIdNumber = userId ? parseInt(userId, 10) : undefined;
    return this.manageService.listManagers(userIdNumber);
  }
}
