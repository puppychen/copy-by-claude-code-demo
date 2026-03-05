import { Module } from '@nestjs/common';
import { MedicalOrganizationsController } from './medical-organizations.controller';
import { MedicalOrganizationsService } from './medical-organizations.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [MedicalOrganizationsController],
  providers: [MedicalOrganizationsService],
  exports: [MedicalOrganizationsService],
})
export class MedicalOrganizationsModule {}
