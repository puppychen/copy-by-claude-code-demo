import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CaseStatus } from '@prisma/client';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto, UpdateCaseStatusDto } from './dto/update-case.dto';

@Injectable()
export class CasesService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    skip?: number;
    take?: number;
    status?: CaseStatus;
    serviceType?: string;
  }) {
    const { skip = 0, take = 20, status, serviceType } = params;

    const where: any = {};
    if (status) where.status = status;
    if (serviceType) where.serviceType = serviceType;

    const [cases, total] = await Promise.all([
      this.prisma.case.findMany({
        skip,
        take,
        where,
        include: {
          assignedOrg: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.case.count({ where }),
    ]);

    return {
      data: cases,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }

  async findById(id: string) {
    const caseItem = await this.prisma.case.findUnique({
      where: { id },
      include: { assignedOrg: true },
    });

    if (!caseItem) {
      throw new NotFoundException('案件不存在');
    }

    return caseItem;
  }

  async create(createCaseDto: CreateCaseDto) {
    return this.prisma.case.create({
      data: {
        ...createCaseDto,
        clientBirthday: new Date(createCaseDto.clientBirthday),
      },
      include: { assignedOrg: true },
    });
  }

  async update(id: string, updateCaseDto: UpdateCaseDto) {
    await this.findById(id);

    const data: any = { ...updateCaseDto };
    if (updateCaseDto.clientBirthday) {
      data.clientBirthday = new Date(updateCaseDto.clientBirthday);
    }

    return this.prisma.case.update({
      where: { id },
      data,
      include: { assignedOrg: true },
    });
  }

  async updateStatus(id: string, updateStatusDto: UpdateCaseStatusDto) {
    await this.findById(id);

    return this.prisma.case.update({
      where: { id },
      data: { status: updateStatusDto.status },
      include: { assignedOrg: true },
    });
  }

  async assign(id: string, organizationId: string) {
    await this.findById(id);

    return this.prisma.case.update({
      where: { id },
      data: {
        assignedOrgId: organizationId,
        assignedAt: new Date(),
        status: CaseStatus.DESIGNATED,
      },
      include: { assignedOrg: true },
    });
  }

  async close(id: string) {
    await this.findById(id);

    return this.prisma.case.update({
      where: { id },
      data: { status: CaseStatus.CLOSED },
      include: { assignedOrg: true },
    });
  }

  async delete(id: string) {
    await this.findById(id);

    await this.prisma.case.delete({ where: { id } });
    return { success: true };
  }

  async getStatistics() {
    const [
      totalCases,
      pendingCount,
      acceptedCount,
      closedCount,
      statusCounts,
      serviceTypeCounts,
      genderCounts,
    ] = await Promise.all([
      this.prisma.case.count(),
      this.prisma.case.count({ where: { status: CaseStatus.PENDING } }),
      this.prisma.case.count({ where: { status: CaseStatus.ACCEPTED } }),
      this.prisma.case.count({ where: { status: CaseStatus.CLOSED } }),
      this.prisma.case.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      this.prisma.case.groupBy({
        by: ['serviceType'],
        _count: { serviceType: true },
      }),
      this.prisma.case.groupBy({
        by: ['clientGender'],
        _count: { clientGender: true },
      }),
    ]);

    return {
      totalCases,
      pendingCount,
      acceptedCount,
      closedCount,
      statusCounts: statusCounts.map((s) => ({
        status: s.status,
        count: s._count.status,
      })),
      serviceTypeCounts: serviceTypeCounts.map((s) => ({
        serviceType: s.serviceType,
        count: s._count.serviceType,
      })),
      genderCounts: genderCounts.map((g) => ({
        gender: g.clientGender,
        count: g._count.clientGender,
      })),
    };
  }
}
