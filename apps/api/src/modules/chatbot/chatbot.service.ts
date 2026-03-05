import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MatchType } from '@prisma/client';
import { CreateChatbotRuleDto, UpdateChatbotRuleDto } from './dto/chatbot-rule.dto';

@Injectable()
export class ChatbotService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    search?: string;
    isEnabled?: boolean;
  }) {
    const { skip = 0, take = 20, search, isEnabled } = params;

    const where: any = {};

    if (search) {
      where.keywords = { has: search };
    }

    if (isEnabled !== undefined) {
      where.isEnabled = isEnabled;
    }

    const [rules, total] = await Promise.all([
      this.prisma.chatbotRule.findMany({
        skip,
        take,
        where,
        include: {
          responses: {
            orderBy: { order: 'asc' },
          },
        },
        orderBy: [{ priority: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.chatbotRule.count({ where }),
    ]);

    return {
      data: rules,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }

  async findById(id: string) {
    const rule = await this.prisma.chatbotRule.findUnique({
      where: { id },
      include: {
        responses: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!rule) {
      throw new NotFoundException('規則不存在');
    }

    return rule;
  }

  async create(createDto: CreateChatbotRuleDto) {
    const { responses, ...ruleData } = createDto;

    return this.prisma.chatbotRule.create({
      data: {
        ...ruleData,
        responses: {
          create: responses.map((r, index) => ({
            ...r,
            order: r.order ?? index,
          })),
        },
      },
      include: {
        responses: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async update(id: string, updateDto: UpdateChatbotRuleDto) {
    await this.findById(id);

    const { responses, ...ruleData } = updateDto;

    // If responses are provided, delete existing and create new ones
    if (responses) {
      await this.prisma.chatbotResponse.deleteMany({
        where: { ruleId: id },
      });

      return this.prisma.chatbotRule.update({
        where: { id },
        data: {
          ...ruleData,
          responses: {
            create: responses.map((r, index) => ({
              ...r,
              order: r.order ?? index,
            })),
          },
        },
        include: {
          responses: {
            orderBy: { order: 'asc' },
          },
        },
      });
    }

    return this.prisma.chatbotRule.update({
      where: { id },
      data: ruleData,
      include: {
        responses: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async toggle(id: string) {
    const rule = await this.findById(id);

    return this.prisma.chatbotRule.update({
      where: { id },
      data: { isEnabled: !rule.isEnabled },
      include: {
        responses: {
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async delete(id: string) {
    await this.findById(id);

    await this.prisma.chatbotRule.delete({ where: { id } });
    return { success: true };
  }

  // Method to find matching rules for a message
  async findMatchingRules(message: string) {
    const rules = await this.prisma.chatbotRule.findMany({
      where: { isEnabled: true },
      include: {
        responses: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { priority: 'asc' },
    });

    const matchedRules = rules.filter((rule) => {
      return rule.keywords.some((keyword) => {
        if (rule.matchType === MatchType.EXACT) {
          return message === keyword;
        } else {
          return message.includes(keyword);
        }
      });
    });

    return matchedRules;
  }
}
