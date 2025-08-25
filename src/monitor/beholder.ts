import { ICache, IMemory, ITicker, ITickerParsed } from 'src/interfaces';
import { Cache } from './cache';

export class Beholder {
  static instance: Beholder;
  cache: ICache;

  static getInstance(automations = []) {
    if (!Beholder.instance) {
      Beholder.instance = new Beholder(automations);
    }
    return Beholder.instance;
  }

  static FIAT_COINS = ['BRL', 'EUR', 'GBP'];
  static DOLLAR_COINS = ['USD', 'USDT', 'USDC', 'TUSD', 'FUSD', 'UST'];

  async getStableConversion(baseAsset, quoteAsset, baseQty) {
    if (Beholder.DOLLAR_COINS.includes(baseAsset)) return baseQty;

    const ticker = await this.getMemory(baseAsset + quoteAsset, 'TICKER');
    if (ticker && ticker.current)
      return parseFloat(baseQty) * ticker.current.close;
    return 0;
  }

  async getFiatConversion(stablecoin, fiatCoin, fiatQty) {
    const ticker = await this.getMemory(stablecoin + fiatCoin, 'TICKER');
    if (ticker && ticker.current)
      return parseFloat(fiatQty) / ticker.current.close;
    return 0;
  }

  async tryUSDConversion(baseAsset, baseQty) {
    if (Beholder.DOLLAR_COINS.includes(baseAsset)) return baseQty;
    if (Beholder.DOLLAR_COINS.includes(baseAsset))
      return this.getFiatConversion('USDT', baseAsset, baseQty);

    for (let i = 0; i < Beholder.DOLLAR_COINS.length; i++) {
      const converted = await this.getStableConversion(
        baseAsset,
        Beholder.DOLLAR_COINS[i],
        baseQty,
      );
      if (converted > 0) {
        return converted;
      }
    }
    return 0;
  }

  async tryFiatConversion(baseAsset, baseQty, fiat: string): Promise<number> {
    if (fiat) {
      fiat = fiat.toUpperCase();
    }
    if (Beholder.FIAT_COINS.includes(baseAsset) && baseAsset == fiat) {
      return baseQty;
    }
    const usd = await this.tryUSDConversion(baseAsset, baseQty);
    if (fiat == 'USD' || !fiat) {
      return usd;
    }
    const usdByFiat = await this.getMemory('USDT' + fiat, 'TICKER');
    if (usdByFiat && usdByFiat.current) {
      return usd * usdByFiat.current.close;
    }
    const fiatByUsd = await this.getMemory(fiat + 'USDT', 'TICKER');
    if (fiatByUsd && fiatByUsd.current) {
      return usd / fiatByUsd.current.close;
    }
    return usd;
  }

  constructor(automations) {
    this.cache = new Cache();
  }

  buildMemoryKey(symbol: string, index: string, interval = undefined): string {
    const indexKey = interval ? `${index}_${interval}` : index;
    const memorykey = `${symbol}:${indexKey}`;
    return memorykey;
  }

  async setCache(
    symbol: string,
    index: string,
    interval,
    value: IMemory,
    executeAutomation: boolean = true,
  ) {
    const memorykey = this.buildMemoryKey(symbol, index, interval);
    this.cache.set(memorykey, value);
    return true;
  }

  async getMemory(
    symbolOrkey: string,
    index?: string,
    interval = undefined,
  ): Promise<IMemory> {
    if (symbolOrkey && index) {
      const memorykey = this.buildMemoryKey(symbolOrkey, index, interval);
      return this.cache.get(memorykey);
    }
    if (symbolOrkey) {
      return this.cache.get(symbolOrkey);
    }
    return this.cache.search();
  }

  async updateTickerMemory(
    symbol: string,
    index: string,
    ticker: ITicker,
    executeAutomation: boolean = true,
  ): Promise<void> {
    const tickerAdapted = this.adapterTicker(ticker);

    const currentMemory = await this.getMemory(symbol, index);
    const newMemory: IMemory = {
      current: currentMemory ? currentMemory.current : tickerAdapted,
      previous: tickerAdapted,
    };

    this.setCache(symbol, index, null, newMemory, executeAutomation);
  }

  async updateMenory(
    symbol: string,
    index: string,
    interval,
    value: ITicker | string,
    executeAutomation = true,
  ) {
    if (!value) {
      return false;
    }

    // if (value.toJson) {
    //   value = value.toJson();
    // }
    if (index === 'TICKER') {
      return this.updateTickerMemory(
        symbol,
        index,
        value as ITicker,
        executeAutomation,
      );
    }
    const adaptedTicker = this.adapterTicker(value as ITicker);
    const memory: IMemory = {
      current: adaptedTicker,
      previous: adaptedTicker,
    };
    return this.setCache(symbol, index, interval, memory, executeAutomation);
  }

  adapterTicker(ticker: ITicker): ITickerParsed {
    return {
      eventType: ticker.eventType,
      eventTime: ticker.eventTime,
      symbol: ticker.symbol,
      priceChange: parseFloat(ticker.priceChange),
      percentChange: parseFloat(ticker.percentChange),
      averagePrice: parseFloat(ticker.averagePrice),
      prevClose: parseFloat(ticker.prevClose),
      close: parseFloat(ticker.close),
      closeQty: parseFloat(ticker.closeQty),
      bestBid: parseFloat(ticker.bestBid),
      bestBidQty: parseFloat(ticker.bestBidQty),
      bestAsk: parseFloat(ticker.bestAsk),
      bestAskQty: parseFloat(ticker.bestAskQty),
      open: parseFloat(ticker.open),
      high: parseFloat(ticker.high),
      low: parseFloat(ticker.low),
      volume: parseFloat(ticker.volume),
      quoteVolume: parseFloat(ticker.quoteVolume),
      openTime: ticker.openTime,
      closeTime: ticker.closeTime,
      firstTradeId: ticker.firstTradeId,
      lastTradeId: ticker.lastTradeId,
      numTrades: ticker.numTrades,
    };
  }
}
