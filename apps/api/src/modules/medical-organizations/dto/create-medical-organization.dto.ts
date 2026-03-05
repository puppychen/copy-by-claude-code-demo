import { IsString, IsOptional, IsArray } from 'class-validator';

export class CreateMedicalOrganizationDto {
  @IsString()
  name: string;

  @IsString()
  type: string;

  @IsString()
  address: string;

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
