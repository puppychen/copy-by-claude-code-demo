import { IsOptional, IsString } from 'class-validator';

export class AuditLogQueryDto {
  @IsOptional()
  @IsString()
  operatorId?: string;

  @IsOptional()
  @IsString()
  action?: string;

  @IsOptional()
  @IsString()
  tableName?: string;

  @IsOptional()
  @IsString()
  search?: string;
}

export class CreateAuditLogDto {
  @IsString()
  operatorId: string;

  @IsString()
  action: string;

  @IsString()
  tableName: string;

  @IsString()
  recordId: string;

  @IsOptional()
  oldData?: any;

  @IsOptional()
  newData?: any;
}
