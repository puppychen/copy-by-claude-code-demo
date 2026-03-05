import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMedicalOrganizationDto } from './dto/create-medical-organization.dto';
import { UpdateMedicalOrganizationDto } from './dto/update-medical-organization.dto';

@Injectable()
export class MedicalOrganizationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    search?: string;
    type?: string;
    vaccine?: string;
    service?: string;
  }) {
    const { skip = 0, take = 20, search, type, vaccine, service } = params;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (type) {
      where.type = type;
    }

    if (vaccine) {
      where.vaccines = { has: vaccine };
    }

    if (service) {
      where.services = { has: service };
    }

    const [organizations, total] = await Promise.all([
      this.prisma.medicalOrganization.findMany({
        skip,
        take,
        where,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.medicalOrganization.count({ where }),
    ]);

    return {
      data: organizations,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }

  async findById(id: string) {
    const organization = await this.prisma.medicalOrganization.findUnique({
      where: { id },
    });

    if (!organization) {
      throw new NotFoundException('醫療機構不存在');
    }

    return organization;
  }

  async create(createDto: CreateMedicalOrganizationDto) {
    return this.prisma.medicalOrganization.create({
      data: createDto,
    });
  }

  async update(id: string, updateDto: UpdateMedicalOrganizationDto) {
    await this.findById(id);

    return this.prisma.medicalOrganization.update({
      where: { id },
      data: updateDto,
    });
  }

  async delete(id: string) {
    await this.findById(id);

    await this.prisma.medicalOrganization.delete({ where: { id } });
    return { success: true };
  }

  async getTypes() {
    const types = await this.prisma.medicalOrganization.groupBy({
      by: ['type'],
      _count: { type: true },
    });

    return types.map((t) => ({
      type: t.type,
      count: t._count.type,
    }));
  }
}
