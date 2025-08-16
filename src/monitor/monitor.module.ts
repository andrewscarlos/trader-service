import { Module } from '@nestjs/common';
import { MonitorService } from './monitor.service';
import { BinanceModule } from 'src/binance/binance.module';

@Module({
  providers: [MonitorService],
  imports: [BinanceModule],
})
export class MonitorModule {}
