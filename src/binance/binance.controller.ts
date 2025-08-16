import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { BinanceService } from './binance.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('binance')
export class BinanceController {
  constructor(private readonly binanceService: BinanceService) {}

  @UseGuards(JwtAuthGuard)
  @Post('sync-exchange-info')
  async syncExchangeInfo() {
    return this.binanceService.syncExchangeInfo();
  }
  // @UseGuards(JwtAuthGuard)
  @Get('balance')
  async getBalance() {
    return this.binanceService.getBalance();
  }
}
