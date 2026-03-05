import { IsString, IsOptional, IsArray, IsNumber, IsBoolean, IsEnum, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { MatchType, ResponseType } from '@prisma/client';

export class ChatbotResponseDto {
  @IsEnum(ResponseType)
  type: ResponseType;

  @IsString()
  content: string;

  @IsOptional()
  @IsNumber()
  order?: number;
}

export class CreateChatbotRuleDto {
  @IsArray()
  @IsString({ each: true })
  keywords: string[];

  @IsOptional()
  @IsNumber()
  priority?: number;

  @IsOptional()
  @IsEnum(MatchType)
  matchType?: MatchType;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatbotResponseDto)
  responses: ChatbotResponseDto[];
}

export class UpdateChatbotRuleDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @IsOptional()
  @IsNumber()
  priority?: number;

  @IsOptional()
  @IsEnum(MatchType)
  matchType?: MatchType;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatbotResponseDto)
  responses?: ChatbotResponseDto[];
}
