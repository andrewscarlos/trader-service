// src/app.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Server, WebSocket } from 'ws';
import type { IncomingMessage } from 'http';
import { AuthService } from 'src/auth/auth.service';

interface IStruct {
  text: string;
  type: 'success' | 'error';
}

export interface INotification {
  notification: IStruct;
}
@WebSocketGateway({ path: '/ws', cors: true })
export class AppGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(AppGateway.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly authService: AuthService,
  ) {}

  @WebSocketServer()
  server: Server;

  afterInit(server: Server) {
    this.logger.log('Gateway inicializado');
    server.on('error', (err) => {
      this.logger.error(`Server error: ${err.message}`, err.stack);
    });
    // setInterval(() => {
    //   this.broadcast({
    //     notification: {
    //       type: 'success',
    //       text: 'Order comprada',
    //     },
    //   });
    // }, 3000);
  }

  async handleConnection(client: WebSocket, req: IncomingMessage) {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost');
      const token = url.searchParams.get('token');
      if (!token) {
        this.logger.warn('Conexão sem token');
        client.close(4401, 'Missing token');
        return;
      }
      if (this.authService.isTokenBlacklisted(token)) {
        this.logger.warn('Token na blacklist');
        client.close(4401, 'Blacklisted token');
        return;
      }
      const payload = await this.jwt.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });
      (client as any).user = { userId: payload.sub, email: payload.email };
      this.logger.log(`Client conectado: ${payload.email}`);
      client.on('error', (err) => {
        this.logger.error(`Client error: ${err.message}`, err.stack);
      });
      client.on('message', (raw) => {
        const msg = raw.toString();
        this.logger.log(`Mensagem crua recebida: ${msg}`);
        // this.broadcast(msg);
      });
    } catch (err: any) {
      this.logger.warn(`Token inválido: ${err?.message}`);
      client.close(4401, 'Unauthorized');
    }
  }

  handleDisconnect(client: WebSocket) {
    const user = (client as any).user;
    this.logger.log(`Client desconectado${user ? `: ${user.email}` : ''}`);
  }

  @SubscribeMessage('message')
  onMessage(
    @MessageBody() payload: unknown,
    @ConnectedSocket() client: WebSocket,
  ) {
    const user = (client as any).user;
    if (!user) {
      client.close(1008, 'Unauthorized');
      return;
    }
    this.logger.log(`Mensagem de ${user.email}: ${JSON.stringify(payload)}`);
    // this.broadcast(`Broadcast: ${JSON.stringify(payload)}`);
    return payload;
  }

  public broadcast(message: INotification) {
    if (!this.server) return;
    this.server.clients.forEach((client) => {
      if (client.readyState === client.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
    this.logger.log(`Broadcast enviado: ${message}`);
  }
}
