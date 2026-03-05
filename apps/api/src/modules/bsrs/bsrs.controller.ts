import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BSRSService } from './bsrs.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateBSRSRecordDto, BSRSQueryDto } from './dto/bsrs.dto';

@Controller('bsrs')
@UseGuards(JwtAuthGuard)
export class BSRSController {
  constructor(private readonly bsrsService: BSRSService) {}

  @Get()
  async findAll(@Query() query: BSRSQueryDto) {
    return this.bsrsService.findAll(query);
  }

  @Get('statistics')
  async getStatistics() {
    return this.bsrsService.getStatistics();
  }

  @Post()
  async create(@Body() createDto: CreateBSRSRecordDto) {
    return this.bsrsService.create(createDto);
  }

  @Get('export')
  async exportData(@Query('userId') userId?: string) {
    return this.bsrsService.exportData(userId);
  }
}
