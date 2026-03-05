import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: { skip?: number; take?: number; search?: string }) {
    const { skip = 0, take = 20, search } = params;

    const where = search
      ? { name: { contains: search, mode: 'insensitive' as const } }
      : {};

    const [data, total] = await Promise.all([
      this.prisma.organization.findMany({
        skip,
        take,
        where,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.organization.count({ where }),
    ]);

    return { data, total, page: Math.floor(skip / take) + 1, limit: take, totalPages: Math.ceil(total / take) };
  }

  async findById(id: string) {
    return this.prisma.organization.findUnique({ where: { id } });
  }

  async create(data: { name: string; serviceTypes: string[] }) {
    return this.prisma.organization.create({ data });
  }

  async update(id: string, data: { name?: string; serviceTypes?: string[] }) {
    return this.prisma.organization.update({ where: { id }, data });
  }

  async delete(id: string) {
    await this.prisma.organization.delete({ where: { id } });
    return { success: true };
  }
}
