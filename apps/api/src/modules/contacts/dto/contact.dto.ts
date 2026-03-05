import { IsString, IsArray, IsOptional, IsInt } from 'class-validator';

export class CreateContactDto {
  @IsString()
  department: string;

  @IsArray()
  @IsString({ each: true })
  services: string[];

  @IsString()
  phone: string;

  @IsOptional()
  @IsInt()
  order?: number;
}

export class UpdateContactDto {
  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  services?: string[];

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsInt()
  order?: number;
}
