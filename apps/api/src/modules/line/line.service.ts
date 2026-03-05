import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client, WebhookEvent, TextMessage, FlexMessage, ImageMessage, MessageAPIResponseBase } from '@line/bot-sdk';
import { ChatbotService } from '../chatbot/chatbot.service';
import { ResponseType } from '@prisma/client';

@Injectable()
export class LineService {
  private readonly logger = new Logger(LineService.name);
  private client: Client;

  constructor(
    private configService: ConfigService,
    private chatbotService: ChatbotService,
  ) {
    const channelAccessToken = this.configService.get<string>('LINE_CHANNEL_ACCESS_TOKEN');
    const channelSecret = this.configService.get<string>('LINE_CHANNEL_SECRET');

    if (channelAccessToken && channelSecret) {
      this.client = new Client({
        channelAccessToken,
        channelSecret,
      });
    }
  }

  async handleWebhook(events: WebhookEvent[]): Promise<void> {
    for (const event of events) {
      try {
        await this.handleEvent(event);
      } catch (error) {
        this.logger.error(`Error handling event: ${error.message}`, error.stack);
      }
    }
  }

  private async handleEvent(event: WebhookEvent): Promise<MessageAPIResponseBase | undefined> {
    if (event.type !== 'message' || event.message.type !== 'text') {
      return;
    }

    const { text } = event.message;
    const { replyToken } = event;

    // Find matching chatbot rules
    const matchedRules = await this.chatbotService.findMatchingRules(text);

    if (matchedRules.length === 0) {
      return;
    }

    // Use the highest priority rule (first match)
    const rule = matchedRules[0];
    const messages = rule.responses.map((response) => this.buildMessage(response));

    if (messages.length > 0) {
      return this.client.replyMessage(replyToken, messages);
    }
  }

  private buildMessage(response: { type: ResponseType; content: string }): TextMessage | ImageMessage | FlexMessage {
    switch (response.type) {
      case ResponseType.TEXT:
        return {
          type: 'text',
          text: response.content,
        };

      case ResponseType.IMAGE:
        return {
          type: 'image',
          originalContentUrl: response.content,
          previewImageUrl: response.content,
        };

      case ResponseType.FLEX:
        try {
          const flexContent = JSON.parse(response.content);
          return {
            type: 'flex',
            altText: 'Flex Message',
            contents: flexContent,
          };
        } catch (error) {
          this.logger.error(`Invalid Flex Message JSON: ${error.message}`);
          return {
            type: 'text',
            text: '訊息格式錯誤',
          };
        }

      default:
        return {
          type: 'text',
          text: response.content,
        };
    }
  }

  // Utility method to push messages to a user
  async pushMessage(userId: string, messages: (TextMessage | ImageMessage | FlexMessage)[]): Promise<MessageAPIResponseBase> {
    return this.client.pushMessage(userId, messages);
  }

  // Utility method to send text message
  async sendTextMessage(userId: string, text: string): Promise<MessageAPIResponseBase> {
    return this.client.pushMessage(userId, {
      type: 'text',
      text,
    });
  }
}
