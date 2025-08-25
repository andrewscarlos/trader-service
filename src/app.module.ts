import { Module } from '@nestjs/common';

import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { BinanceModule } from './binance/binance.module';
import { MonitorModule } from './monitor/monitor.module';
import { WebsocketModule } from './websocket/websocket.module';

@Module({
  imports: [PrismaModule, UsersModule, AuthModule, BinanceModule, MonitorModule, WebsocketModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
