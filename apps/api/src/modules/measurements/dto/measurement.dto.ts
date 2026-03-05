import { IsEnum, IsNumber, IsOptional, IsString, IsDateString } from 'class-validator';
import { MeasurementType } from '@prisma/client';

export class CreateMeasurementDto {
  @IsString()
  userId: string;

  @IsEnum(MeasurementType)
  type: MeasurementType;

  @IsNumber()
  value: number;

  @IsOptional()
  @IsNumber()
  value2?: number;

  @IsString()
  unit: string;

  @IsDateString()
  measuredAt: string;
}

export class MeasurementQueryDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsEnum(MeasurementType)
  type?: MeasurementType;

  @IsOptional()
  @IsString()
  search?: string;
}
