import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateContactDto, UpdateContactDto } from './dto/contact.dto';

@Injectable()
export class ContactsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.contactInfo.findMany({
      orderBy: { order: 'asc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.contactInfo.findUnique({
      where: { id },
    });
  }

  async create(dto: CreateContactDto) {
    return this.prisma.contactInfo.create({
      data: dto,
    });
  }

  async update(id: string, dto: UpdateContactDto) {
    return this.prisma.contactInfo.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    return this.prisma.contactInfo.delete({
      where: { id },
    });
  }
}
