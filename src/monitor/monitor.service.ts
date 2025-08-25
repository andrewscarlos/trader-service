import {
  Injectable,
  Logger,
  OnModuleInit,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { Beholder } from './beholder';
import { BinanceService } from 'src/binance/binance.service';
import { AppGateway } from 'src/websocket/gateway';
import { ITicker } from 'src/interfaces';
const DEFAULT_USER_ID = 'system';

enum OrderStatus {
  FILLED = 'FILLED',
  REJECTED = 'REJECTED',
}

type ExecutionReport = {
  s: string; // symbol
  i: number | string; // orderId
  S: string; // side
  o: string; // type
  X: string; // status
  T: number; // transactTime
  Z?: string; // cumulative quote qty
  z?: string; // cumulative executed qty
  n?: string; // commission
  q?: string; // last filled qty (ou qty)
  N?: string; // commission asset
  r?: string; // reject reason
};

type Order = {
  symbol: string;
  orderId: number | string;
  side: string;
  type: string;
  status: OrderStatus;
  transactTime: number;
  avgPrice?: number;
  commission?: number;
  quantity?: number;
  net?: number;
  obs?: string;
};
@Injectable()
export class MonitorService implements OnModuleInit, OnApplicationBootstrap {
  private readonly logger = new Logger(MonitorService.name);
  private beholder: Beholder;

  constructor(
    private readonly binance: BinanceService,
    private readonly wss: AppGateway,
  ) {
    this.beholder = Beholder.getInstance();
  }

  async loadWallet(userId: string, automations = false) {
    const info = await this.binance.getBalance();

    const results = await Promise.all(
      Object.keys(info).map(async (item) => {
        // if (automations) {
        //   const memory = await this.beholder.getMemory(
        //     item,
        //     `WALLET_${userId}`,
        //   );
        //   if (memory == info[item].available) return;
        // }
        this.beholder.updateMenory(
          item,
          `Wallet_${userId}`,
          null,
          info[item].available,
          automations,
        );
      }),
    );

    if (results?.length) {
      results.filter(Boolean).forEach(() =>
        this.wss.broadcast({
          notification: { text: 'Wallet atualizada', type: 'success' },
        }),
      );
    }

    return Object.keys(info).map((item) => ({
      symbol: item,
      available: info[item].available,
      onOrder: info[item].onOrder,
    }));
  }

  async onModuleInit() {
    this.binance.tickerStream(async (markets: ITicker[]) => {
      await Promise.all(
        markets.map((mkt) =>
          this.beholder.updateMenory(mkt.symbol, 'TICKER', null, mkt),
        ),
      );
    });
  }
  async processBalanceData(userId, Data) {
    const wallet = await this.loadWallet(DEFAULT_USER_ID, true);
    this.logger.log(`Wallet inicializada (${wallet.length} ativos)`);
  }

  async processExecutationData(userId, data) {
    const order: Order = {
      symbol: data.s,
      orderId: data.i,
      side: data.S,
      type: data.o,
      status: data.X as OrderStatus,
      transactTime: data.T,
    };

    if (order.status === OrderStatus.FILLED) {
      const quoteAmount = parseFloat(String(data.Z ?? '0')); // valor em moeda de cotação
      const executedQty = parseFloat(String(data.z ?? '1')); // evita divisão por zero
      const commissionNum = parseFloat(String(data.n ?? '0'));

      order.avgPrice = quoteAmount / executedQty;
      order.commission = commissionNum;
      order.quantity = parseFloat(String(data.q ?? data.z ?? '0'));

      const isQuoteCommission = !!data.N && order.symbol.endsWith(data.N!);
      order.net = isQuoteCommission ? quoteAmount - commissionNum : quoteAmount;
    } else if (order.status === OrderStatus.REJECTED) {
      order.obs = data.r || '';
    }

    return order;
  }

  async onApplicationBootstrap() {
    try {
      this.binance.userDataStream(
        (data) => this.processBalanceData(DEFAULT_USER_ID, data),
        (data) => this.processExecutationData(DEFAULT_USER_ID, data),
      );
    } catch (err) {
      this.logger.error('Falha ao iniciar wallet', err as Error);
    }
  }
}
