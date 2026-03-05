import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: '請輸入有效的電子郵件' })
  @IsNotEmpty({ message: '電子郵件不可為空' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: '密碼不可為空' })
  @MinLength(6, { message: '密碼至少需要6個字元' })
  password: string;
}
