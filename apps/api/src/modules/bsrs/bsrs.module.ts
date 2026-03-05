import { Module } from '@nestjs/common';
import { BSRSService } from './bsrs.service';
import { BSRSController } from './bsrs.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BSRSController],
  providers: [BSRSService],
  exports: [BSRSService],
})
export class BSRSModule {}
