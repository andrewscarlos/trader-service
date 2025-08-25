import { Module } from '@nestjs/common';
import { WebsocketService } from './websocket.service';
import { AppGateway } from './gateway';
import { AuthModule } from 'src/auth/auth.module'; // importa o MÓDULO, não o service

@Module({
  imports: [AuthModule],                 // <- aqui!
  providers: [WebsocketService, AppGateway],
  exports: [AppGateway],                 // se precisar usar o gateway em outro módulo
})
export class WebsocketModule {}
