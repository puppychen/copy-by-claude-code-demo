import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBSRSRecordDto } from './dto/bsrs.dto';

@Injectable()
export class BSRSService {
  constructor(private prisma: PrismaService) {}

  private calculateRiskLevel(totalScore: number, hasQ6: boolean, q6Score?: number): string {
    // 如果第6題分數 >= 2，直接判定為重度
    if (hasQ6 && q6Score !== undefined && q6Score >= 2) {
      return '重度';
    }

    // 根據前5題總分判定
    if (totalScore <= 5) return '正常';
    if (totalScore <= 9) return '輕度';
    if (totalScore <= 14) return '中度';
    return '重度';
  }

  async findAll(query?: { userId?: string; riskLevel?: string; search?: string }) {
    const where: any = {};

    if (query?.userId) {
      where.userId = query.userId;
    }

    if (query?.riskLevel) {
      where.riskLevel = query.riskLevel;
    }

    if (query?.search) {
      where.user = {
        name: { contains: query.search, mode: 'insensitive' },
      };
    }

    const records = await this.prisma.bSRSRecord.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return records;
  }

  async create(dto: CreateBSRSRecordDto) {
    const totalScore = dto.q1 + dto.q2 + dto.q3 + dto.q4 + dto.q5;
    const hasQ6 = dto.q6 !== undefined && dto.q6 !== null;
    const riskLevel = this.calculateRiskLevel(totalScore, hasQ6, dto.q6);

    return this.prisma.bSRSRecord.create({
      data: {
        userId: dto.userId,
        q1: dto.q1,
        q2: dto.q2,
        q3: dto.q3,
        q4: dto.q4,
        q5: dto.q5,
        q6: dto.q6,
        totalScore,
        riskLevel,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async exportData(userId?: string) {
    const where = userId ? { userId } : {};

    const records = await this.prisma.bSRSRecord.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: [{ userId: 'asc' }, { createdAt: 'desc' }],
    });

    return records;
  }

  async getStatistics() {
    const stats = await this.prisma.bSRSRecord.groupBy({
      by: ['riskLevel'],
      _count: true,
    });

    return stats;
  }
}
