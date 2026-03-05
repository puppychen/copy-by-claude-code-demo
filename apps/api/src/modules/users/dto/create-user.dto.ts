import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum, IsOptional, IsArray } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: '姓名不可為空' })
  name: string;

  @IsEmail({}, { message: '請輸入有效的電子郵件' })
  @IsNotEmpty({ message: '電子郵件不可為空' })
  email: string;

  @IsString()
  @MinLength(6, { message: '密碼至少需要6個字元' })
  password: string;

  @IsEnum(Role, { message: '無效的角色類型' })
  @IsOptional()
  role?: Role;

  @IsArray()
  @IsOptional()
  permissions?: string[];

  @IsString()
  @IsOptional()
  organizationId?: string;
}
