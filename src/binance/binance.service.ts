import { Injectable } from '@nestjs/common';

import { PrismaService } from 'src/prisma/prisma.service';
import { Symbols } from '@prisma/client';
import { IBalance } from 'src/interfaces';
import { Beholder } from 'src/monitor/beholder';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const Binance = require('node-binance-api');
@Injectable()
export class BinanceService {
  private binance: any;
  private beholder: Beholder;

  constructor(private prisma: PrismaService) {
    this.binance = new Binance().options({
      APIKEY: process.env.API_KEY,
      APISECRET: process.env.SECRET_KEY,
      useServerTime: true,
      test: false,
      verbose: false,
    });

    this.beholder = Beholder.getInstance();
  }

  getexchangeInfo() {
    return this.binance.exchangeInfo();
  }

  async syncExchangeInfo() {
    const data = await this.getexchangeInfo();
    let usetBlvt = false;
    let ignoredCoins = [];
    let symbols: Symbols[] = data.symbols.map((item) => {
      if (
        !usetBlvt &&
        (item.baseAsset.endsWith('UP') || item.baseAsset.endsWith('DOWN'))
      )
        return false;

      if (
        ignoredCoins.includes(item.quoteAsset) ||
        ignoredCoins.includes(item.baseAsset)
      )
        return false;

      const notionalFilter = item.filters.find(
        (f) => f.filterType === 'NOTIONAL',
      );
      const lotSizeFilter = item.filters.find(
        (f) => f.filterType === 'LOT_SIZE',
      );
      const priceFilter = item.filters.find(
        (f) => f.filterType === 'PRICE_FILTER',
      );

      const symbols: Symbols = {
        symbol: item.symbol,
        basePrecision: item.baseAssetPrecision,
        quotePrecision: item.quoteAssetPrecision,
        base: item.baseAsset,
        quote: item.quoteAsset,
        minNotional: notionalFilter ? notionalFilter.minNotional : '1',
        minLoteSize: lotSizeFilter ? lotSizeFilter.minQty : '1',
        stepSize: lotSizeFilter ? lotSizeFilter.stepSize : '1',
        tickSize: priceFilter ? priceFilter.tickSize : '1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      return symbols;
    });

    symbols = symbols.filter((s) => s);
    await this.prisma.symbols.createMany({
      data: symbols,
      skipDuplicates: true,
    });
  }

  async getBalance(): Promise<IBalance> {
    await this.binance.useServerTime();
    const info = await this.binance.balance();
    let total = 0;
    const coins = Object.keys(info);

    await Promise.all(
      coins.map(async (coin) => {
        let partial =
          parseFloat(info[coin].available) + parseFloat(info[coin].onOrder);
        if (partial > 0)
          partial = await this.beholder.tryFiatConversion(coin, partial, 'USD');
        info[coin].fiatEstimate = partial;
        total += partial;
      }),
    );

    info.fiatEstimate = `~USD ${total.toFixed(2)}`;

    return info;
  }

  getBalanceTicker() {
    return this.binance.balance();
  }

  tickerStream(callback: (market: any) => void): void {
    this.binance.websockets.prevDay(
      null,
      (_raw: any, converted: any) => {
        callback(converted);
      },
      true,
    );
  }

  userDataStream(balanceCallback, executionCallback) {
    this.binance.websockets.userData(
      () => {},
      balanceCallback,
      executionCallback,
      (data) => {
        this.binance.options.listenKey = data;
      },
      () => {},
    );
  }
}
