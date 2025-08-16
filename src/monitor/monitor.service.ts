import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { BinanceService } from 'src/binance/binance.service';
import { Beholder } from './beholder';
import { ITicker } from 'src/interfaces';

@Injectable()
export class MonitorService implements OnModuleInit {
  private readonly logger = new Logger(BinanceService.name);
  private streamId?: string;

  constructor(private readonly binance: BinanceService) {}

  async onModuleInit() {
    this.binance.tickerStream(async (markets: ITicker[]) => {
      const beholder = Beholder.getInstance();
      // console.log(JSON.stringify(markets))
      markets.map((mkt) =>
        beholder.updateMenory(mkt.symbol, 'TICKER', null, mkt),
      );
    });
  }
}
