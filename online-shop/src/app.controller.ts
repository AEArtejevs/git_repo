import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  // GET /health tells Docker or a monitoring tool if the app works
  @Get('health')
  getHealth() {
    return this.appService.checkHealth();
  }
}
