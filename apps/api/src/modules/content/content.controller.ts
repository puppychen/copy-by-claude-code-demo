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
import { ContentService } from './content.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { CreateArticleDto, UpdateArticleDto } from './dto/article.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  // Category endpoints
  @Get('categories')
  getCategoryTree() {
    return this.contentService.getCategoryTree();
  }

  @Get('categories/:id')
  getCategoryById(@Param('id') id: string) {
    return this.contentService.getCategoryById(id);
  }

  @Post('categories')
  createCategory(@Body() createDto: CreateCategoryDto) {
    return this.contentService.createCategory(createDto);
  }

  @Put('categories/:id')
  updateCategory(
    @Param('id') id: string,
    @Body() updateDto: UpdateCategoryDto,
  ) {
    return this.contentService.updateCategory(id, updateDto);
  }

  @Delete('categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.contentService.deleteCategory(id);
  }

  // Article endpoints
  @Get('articles')
  getArticles(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
  ) {
    const skip = page ? (parseInt(page) - 1) * parseInt(limit || '20') : 0;
    const take = limit ? parseInt(limit) : 20;

    return this.contentService.getArticles({
      skip,
      take,
      search,
      categoryId,
    });
  }

  @Get('articles/:id')
  getArticleById(@Param('id') id: string) {
    return this.contentService.getArticleById(id);
  }

  @Post('articles')
  createArticle(@Body() createDto: CreateArticleDto) {
    return this.contentService.createArticle(createDto);
  }

  @Put('articles/:id')
  updateArticle(@Param('id') id: string, @Body() updateDto: UpdateArticleDto) {
    return this.contentService.updateArticle(id, updateDto);
  }

  @Delete('articles/:id')
  deleteArticle(@Param('id') id: string) {
    return this.contentService.deleteArticle(id);
  }
}
