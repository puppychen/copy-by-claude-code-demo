import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { CreateArticleDto, UpdateArticleDto } from './dto/article.dto';

@Injectable()
export class ContentService {
  constructor(private prisma: PrismaService) {}

  // Category methods
  async getCategoryTree() {
    const categories = await this.prisma.contentCategory.findMany({
      include: {
        children: {
          include: {
            children: {
              include: {
                children: true,
                articles: true,
              },
            },
            articles: true,
          },
        },
        articles: true,
      },
      where: {
        parentId: null,
      },
      orderBy: { createdAt: 'asc' },
    });

    return categories;
  }

  async getCategoryById(id: string) {
    const category = await this.prisma.contentCategory.findUnique({
      where: { id },
      include: {
        children: true,
        articles: true,
        parent: true,
      },
    });

    if (!category) {
      throw new NotFoundException('分類不存在');
    }

    return category;
  }

  async createCategory(createDto: CreateCategoryDto) {
    if (createDto.parentId) {
      const parent = await this.prisma.contentCategory.findUnique({
        where: { id: createDto.parentId },
      });
      if (!parent) {
        throw new BadRequestException('父分類不存在');
      }
    }

    return this.prisma.contentCategory.create({
      data: createDto,
      include: {
        children: true,
        articles: true,
      },
    });
  }

  async updateCategory(id: string, updateDto: UpdateCategoryDto) {
    await this.getCategoryById(id);

    if (updateDto.parentId) {
      if (updateDto.parentId === id) {
        throw new BadRequestException('分類不能作為自己的父分類');
      }
      const parent = await this.prisma.contentCategory.findUnique({
        where: { id: updateDto.parentId },
      });
      if (!parent) {
        throw new BadRequestException('父分類不存在');
      }
    }

    return this.prisma.contentCategory.update({
      where: { id },
      data: updateDto,
      include: {
        children: true,
        articles: true,
      },
    });
  }

  async deleteCategory(id: string) {
    const category = await this.getCategoryById(id);

    if (category.children.length > 0) {
      throw new BadRequestException('無法刪除有子分類的分類');
    }

    if (category.articles.length > 0) {
      throw new BadRequestException('無法刪除有文章的分類');
    }

    await this.prisma.contentCategory.delete({ where: { id } });
    return { success: true };
  }

  // Article methods
  async getArticles(params: {
    skip?: number;
    take?: number;
    search?: string;
    categoryId?: string;
  }) {
    const { skip = 0, take = 20, search, categoryId } = params;

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const [articles, total] = await Promise.all([
      this.prisma.article.findMany({
        skip,
        take,
        where,
        include: {
          category: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.article.count({ where }),
    ]);

    return {
      data: articles,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }

  async getArticleById(id: string) {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!article) {
      throw new NotFoundException('文章不存在');
    }

    return article;
  }

  async createArticle(createDto: CreateArticleDto) {
    const category = await this.prisma.contentCategory.findUnique({
      where: { id: createDto.categoryId },
    });

    if (!category) {
      throw new BadRequestException('分類不存在');
    }

    return this.prisma.article.create({
      data: createDto,
      include: {
        category: true,
      },
    });
  }

  async updateArticle(id: string, updateDto: UpdateArticleDto) {
    await this.getArticleById(id);

    if (updateDto.categoryId) {
      const category = await this.prisma.contentCategory.findUnique({
        where: { id: updateDto.categoryId },
      });
      if (!category) {
        throw new BadRequestException('分類不存在');
      }
    }

    return this.prisma.article.update({
      where: { id },
      data: updateDto,
      include: {
        category: true,
      },
    });
  }

  async deleteArticle(id: string) {
    await this.getArticleById(id);

    await this.prisma.article.delete({ where: { id } });
    return { success: true };
  }
}
