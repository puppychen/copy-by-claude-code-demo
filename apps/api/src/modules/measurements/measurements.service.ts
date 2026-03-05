import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MeasurementType } from '@prisma/client';

@Injectable()
export class MeasurementsService {
  constructor(private prisma: PrismaService) {}

  async findUsersWithMeasurements(search?: string) {
    const where = search
      ? {
          measurements: { some: {} },
          name: { contains: search, mode: 'insensitive' as const },
        }
      : { measurements: { some: {} } };

    const users = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        _count: {
          select: { measurements: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return users;
  }

  async findByUser(userId: string, type?: MeasurementType) {
    const where: any = { userId };
    if (type) {
      where.type = type;
    }

    const measurements = await this.prisma.physiologicalMeasurement.findMany({
      where,
      orderBy: { measuredAt: 'desc' },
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

    return measurements;
  }

  async create(data: {
    userId: string;
    type: MeasurementType;
    value: number;
    value2?: number;
    unit: string;
    measuredAt: Date;
  }) {
    return this.prisma.physiologicalMeasurement.create({
      data,
    });
  }

  async exportData(userId?: string) {
    const where = userId ? { userId } : {};

    const measurements = await this.prisma.physiologicalMeasurement.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: [{ userId: 'asc' }, { measuredAt: 'desc' }],
    });

    return measurements;
  }

  async getStatsByUser(userId: string) {
    const stats = await this.prisma.physiologicalMeasurement.groupBy({
      by: ['type'],
      where: { userId },
      _count: true,
      _avg: { value: true },
      _max: { value: true },
      _min: { value: true },
    });

    return stats;
  }
}
