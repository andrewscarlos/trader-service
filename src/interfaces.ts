export interface ITicker {
  eventType: string;
  eventTime: number;
  symbol: string;
  priceChange: string;
  percentChange: string;
  averagePrice: string;
  prevClose: string;
  close: string;
  closeQty: string;
  bestBid: string;
  bestBidQty: string;
  bestAsk: string;
  bestAskQty: string;
  open: string;
  high: string;
  low: string;
  volume: string;
  quoteVolume: string;
  openTime: number;
  closeTime: number;
  firstTradeId: number;
  lastTradeId: number;
  numTrades: number;
  toJson: () => ITicker;
}

export interface ITickerParsed {
  eventType: string;
  eventTime: number;
  symbol: string;
  priceChange: number;
  percentChange: number;
  averagePrice: number;
  prevClose: number;
  close: number;
  closeQty: number;
  bestBid: number;
  bestBidQty: number;
  bestAsk: number;
  bestAskQty: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  quoteVolume: number;
  openTime: number;
  closeTime: number;
  firstTradeId: number;
  lastTradeId: number;
  numTrades: number;
}

export interface IDatabalance {
  available: string;
  onOrder: string;
  fiatEstimate: string;
}
export interface IBalance {
  [key: string]: IDatabalance;
}

export interface IMemory {
  current: ITickerParsed;
  previous: ITickerParsed;
}

export interface ICache {
  get(key: string): Promise<IMemory>;
  set(key: string, value: IMemory): Promise<void>;
  search(pattern?: string): Promise<any>;
}
