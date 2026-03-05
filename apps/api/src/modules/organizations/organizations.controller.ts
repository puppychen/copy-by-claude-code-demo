import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('organizations')
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string, @Query('search') search?: string) {
    return this.organizationsService.findAll({
      skip: (parseInt(page || '1', 10) - 1) * parseInt(limit || '20', 10),
      take: parseInt(limit || '20', 10),
      search,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.organizationsService.findById(id);
  }

  @Post()
  create(@Body() data: { name: string; serviceTypes: string[] }) {
    return this.organizationsService.create(data);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: { name?: string; serviceTypes?: string[] }) {
    return this.organizationsService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.organizationsService.delete(id);
  }
}
