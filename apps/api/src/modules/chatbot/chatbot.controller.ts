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
import { ChatbotService } from './chatbot.service';
import { CreateChatbotRuleDto, UpdateChatbotRuleDto } from './dto/chatbot-rule.dto';

@Controller('chatbot-rules')
@UseGuards(JwtAuthGuard)
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('isEnabled') isEnabled?: string,
  ) {
    const skip = page ? (parseInt(page) - 1) * parseInt(limit || '20') : 0;
    const take = limit ? parseInt(limit) : 20;

    return this.chatbotService.findAll({
      skip,
      take,
      search,
      isEnabled: isEnabled === 'true' ? true : isEnabled === 'false' ? false : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.chatbotService.findById(id);
  }

  @Post()
  create(@Body() createDto: CreateChatbotRuleDto) {
    return this.chatbotService.create(createDto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateDto: UpdateChatbotRuleDto) {
    return this.chatbotService.update(id, updateDto);
  }

  @Put(':id/toggle')
  toggle(@Param('id') id: string) {
    return this.chatbotService.toggle(id);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.chatbotService.delete(id);
  }
}
