import { Module } from '@nestjs/common';
import { MonitorService } from './monitor.service';
import { BinanceModule } from 'src/binance/binance.module';
import { WebsocketModule } from 'src/websocket/websocket.module';

@Module({
  providers: [MonitorService],
  imports: [BinanceModule, WebsocketModule],
})
export class MonitorModule {}
