import { IsString, IsEmail, IsOptional, IsArray, IsEnum } from 'class-validator';
import { Role } from '@prisma/client';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail({}, { message: '請輸入有效的電子郵件' })
  email?: string;

  @IsOptional()
  @IsEnum(Role, { message: '無效的角色類型' })
  role?: Role;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @IsOptional()
  @IsString()
  organizationId?: string;
}
