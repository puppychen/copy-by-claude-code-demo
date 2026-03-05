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
import { MedicalOrganizationsService } from './medical-organizations.service';
import { CreateMedicalOrganizationDto } from './dto/create-medical-organization.dto';
import { UpdateMedicalOrganizationDto } from './dto/update-medical-organization.dto';

@Controller('medical-organizations')
@UseGuards(JwtAuthGuard)
export class MedicalOrganizationsController {
  constructor(
    private readonly medicalOrganizationsService: MedicalOrganizationsService,
  ) {}

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('type') type?: string,
    @Query('vaccine') vaccine?: string,
    @Query('service') service?: string,
  ) {
    const skip = page ? (parseInt(page) - 1) * parseInt(limit || '20') : 0;
    const take = limit ? parseInt(limit) : 20;

    return this.medicalOrganizationsService.findAll({
      skip,
      take,
      search,
      type,
      vaccine,
      service,
    });
  }

  @Get('types')
  getTypes() {
    return this.medicalOrganizationsService.getTypes();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.medicalOrganizationsService.findById(id);
  }

  @Post()
  create(@Body() createDto: CreateMedicalOrganizationDto) {
    return this.medicalOrganizationsService.create(createDto);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateMedicalOrganizationDto,
  ) {
    return this.medicalOrganizationsService.update(id, updateDto);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.medicalOrganizationsService.delete(id);
  }
}
