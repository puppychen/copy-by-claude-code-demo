import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MeasurementsService } from './measurements.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateMeasurementDto } from './dto/measurement.dto';
import { MeasurementType } from '@prisma/client';

@Controller('measurements')
@UseGuards(JwtAuthGuard)
export class MeasurementsController {
  constructor(private readonly measurementsService: MeasurementsService) {}

  @Get('users')
  async findUsersWithMeasurements(@Query('search') search?: string) {
    return this.measurementsService.findUsersWithMeasurements(search);
  }

  @Get('user/:userId')
  async findByUser(
    @Param('userId') userId: string,
    @Query('type') type?: MeasurementType,
  ) {
    return this.measurementsService.findByUser(userId, type);
  }

  @Get('user/:userId/stats')
  async getStatsByUser(@Param('userId') userId: string) {
    return this.measurementsService.getStatsByUser(userId);
  }

  @Post()
  async create(@Body() createDto: CreateMeasurementDto) {
    return this.measurementsService.create({
      ...createDto,
      measuredAt: new Date(createDto.measuredAt),
    });
  }

  @Get('export')
  async exportData(@Query('userId') userId?: string) {
    return this.measurementsService.exportData(userId);
  }
}
