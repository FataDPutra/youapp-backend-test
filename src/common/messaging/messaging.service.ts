import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Connection, Channel, connect } from 'amqplib';

@Injectable()
export class MessagingService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MessagingService.name);
  private connection: Connection | null = null;
  private channel: Channel | null = null;

  constructor(@Inject(ConfigService) private readonly configService: ConfigService) {}

  async onModuleInit() {
    const url = this.configService.get<string>('RABBITMQ_URL');
    if (!url) {
      this.logger.warn('RABBITMQ_URL is not configured, messaging is disabled.');
      return;
    }

    try {
      this.connection = await connect(url);
      this.channel = await this.connection.createChannel();
      this.logger.log('Connected to RabbitMQ');
    } catch (err) {
      this.logger.error('Failed to connect to RabbitMQ', err as any);
    }
  }

  async onModuleDestroy() {
    await this.channel?.close().catch(() => undefined);
    await this.connection?.close().catch(() => undefined);
  }

  async publishNewMessage(payload: any) {
    if (!this.channel) {
      this.logger.warn('RabbitMQ channel is not ready, message not published.');
      return;
    }
    const exchange = 'chat.exchange';
    const routingKey = 'chat.message.created';

    await this.channel.assertExchange(exchange, 'topic', { durable: true });
    this.channel.publish(exchange, routingKey, Buffer.from(JSON.stringify(payload)));
    this.logger.log(`Published NEW_MESSAGE to RabbitMQ: ${JSON.stringify(payload)}`);
  }
}



