import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CasesService } from './cases.service';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto, UpdateCaseStatusDto } from './dto/update-case.dto';
import { CaseStatus } from '@prisma/client';

@Controller('cases')
@UseGuards(JwtAuthGuard)
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: CaseStatus,
    @Query('serviceType') serviceType?: string,
  ) {
    const skip = page ? (parseInt(page) - 1) * parseInt(limit || '20') : 0;
    const take = limit ? parseInt(limit) : 20;

    return this.casesService.findAll({
      skip,
      take,
      status,
      serviceType,
    });
  }

  @Get('statistics')
  getStatistics() {
    return this.casesService.getStatistics();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.casesService.findById(id);
  }

  @Post()
  create(@Body() createCaseDto: CreateCaseDto) {
    return this.casesService.create(createCaseDto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateCaseDto: UpdateCaseDto) {
    return this.casesService.update(id, updateCaseDto);
  }

  @Put(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateCaseStatusDto,
  ) {
    return this.casesService.updateStatus(id, updateStatusDto);
  }

  @Put(':id/assign')
  assign(
    @Param('id') id: string,
    @Body('organizationId') organizationId: string,
  ) {
    return this.casesService.assign(id, organizationId);
  }

  @Put(':id/close')
  close(@Param('id') id: string) {
    return this.casesService.close(id);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.casesService.delete(id);
  }
}
