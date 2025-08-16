import { Module } from '@nestjs/common';
import { BinanceService } from './binance.service';
import { BinanceController } from './binance.controller';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [AuthModule],
  providers: [BinanceService],
  controllers: [BinanceController],
  exports: [BinanceService], 
})
export class BinanceModule {}
