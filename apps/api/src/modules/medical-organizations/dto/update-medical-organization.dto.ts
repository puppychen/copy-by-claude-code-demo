import { IsString, IsOptional, IsArray } from 'class-validator';

export class UpdateMedicalOrganizationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  vaccines?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  services?: string[];
}
