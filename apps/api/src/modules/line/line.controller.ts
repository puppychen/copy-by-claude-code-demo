import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  RawBodyRequest,
  Req,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import * as crypto from 'crypto';
import { WebhookEvent } from '@line/bot-sdk';
import { LineService } from './line.service';

@Controller('line')
export class LineController {
  private readonly logger = new Logger(LineController.name);

  constructor(
    private readonly lineService: LineService,
    private readonly configService: ConfigService,
  ) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-line-signature') signature: string,
    @Body() body: { events: WebhookEvent[] },
  ): Promise<string> {
    // Validate signature
    const channelSecret = this.configService.get<string>('LINE_CHANNEL_SECRET');

    if (channelSecret && signature) {
      const rawBody = req.rawBody;
      if (rawBody) {
        const hash = crypto
          .createHmac('SHA256', channelSecret)
          .update(rawBody)
          .digest('base64');

        if (hash !== signature) {
          this.logger.warn('Invalid LINE webhook signature');
          return 'Invalid signature';
        }
      }
    }

    // Process events
    if (body.events && body.events.length > 0) {
      await this.lineService.handleWebhook(body.events);
    }

    return 'OK';
  }
}
