import { IsString, IsOptional, IsBoolean, IsDateString, IsEnum } from 'class-validator';
import { CaseStatus } from '@prisma/client';

export class UpdateCaseDto {
  @IsOptional()
  @IsEnum(CaseStatus)
  status?: CaseStatus;

  @IsOptional()
  @IsString()
  serviceType?: string;

  @IsOptional()
  @IsString()
  assignedOrgId?: string;

  // 申請人資訊
  @IsOptional()
  @IsString()
  applicantName?: string;

  @IsOptional()
  @IsString()
  applicantOrg?: string;

  @IsOptional()
  @IsString()
  applicantTitle?: string;

  @IsOptional()
  @IsString()
  applicantPhone?: string;

  // 個案資訊
  @IsOptional()
  @IsString()
  clientName?: string;

  @IsOptional()
  @IsString()
  clientGender?: string;

  @IsOptional()
  @IsString()
  clientIdNumber?: string;

  @IsOptional()
  @IsDateString()
  clientBirthday?: string;

  @IsOptional()
  @IsString()
  clientAddress?: string;

  @IsOptional()
  @IsBoolean()
  hasTube?: boolean;

  @IsOptional()
  @IsString()
  tubeType?: string;

  @IsOptional()
  @IsString()
  caregiverName?: string;

  @IsOptional()
  @IsString()
  caregiverRelation?: string;
}

export class UpdateCaseStatusDto {
  @IsEnum(CaseStatus)
  status: CaseStatus;
}
