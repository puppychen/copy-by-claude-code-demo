import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAuditLogDto, AuditLogQueryDto } from './dto/audit-log.dto';

@Injectable()
export class AuditLogsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query?: AuditLogQueryDto, page = 1, limit = 20) {
    const where: any = {};

    if (query?.operatorId) {
      where.operatorId = query.operatorId;
    }

    if (query?.action) {
      where.action = query.action;
    }

    if (query?.tableName) {
      where.tableName = query.tableName;
    }

    if (query?.search) {
      where.OR = [
        { operator: { name: { contains: query.search, mode: 'insensitive' } } },
        { tableName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, logs] = await Promise.all([
      this.prisma.auditLog.count({ where }),
      this.prisma.auditLog.findMany({
        where,
        include: {
          operator: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      data: logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    return this.prisma.auditLog.findUnique({
      where: { id },
      include: {
        operator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async create(dto: CreateAuditLogDto) {
    return this.prisma.auditLog.create({
      data: {
        operatorId: dto.operatorId,
        action: dto.action,
        tableName: dto.tableName,
        recordId: dto.recordId,
        oldData: dto.oldData,
        newData: dto.newData,
      },
    });
  }

  async exportData(query?: AuditLogQueryDto) {
    const where: any = {};

    if (query?.operatorId) {
      where.operatorId = query.operatorId;
    }

    if (query?.action) {
      where.action = query.action;
    }

    if (query?.tableName) {
      where.tableName = query.tableName;
    }

    const logs = await this.prisma.auditLog.findMany({
      where,
      include: {
        operator: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return logs;
  }

  // 工具方法：記錄審計日誌
  async logAction(
    operatorId: string,
    action: 'CREATE' | 'UPDATE' | 'DELETE',
    tableName: string,
    recordId: string,
    oldData?: any,
    newData?: any,
  ) {
    return this.create({
      operatorId,
      action,
      tableName,
      recordId,
      oldData,
      newData,
    });
  }
}
