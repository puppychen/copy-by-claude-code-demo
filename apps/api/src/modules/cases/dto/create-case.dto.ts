import { IsString, IsOptional, IsBoolean, IsDateString, IsEnum } from 'class-validator';
import { CaseStatus } from '@prisma/client';

export class CreateCaseDto {
  @IsOptional()
  @IsEnum(CaseStatus)
  status?: CaseStatus;

  @IsString()
  serviceType: string;

  @IsOptional()
  @IsString()
  assignedOrgId?: string;

  // 申請人資訊
  @IsString()
  applicantName: string;

  @IsString()
  applicantOrg: string;

  @IsString()
  applicantTitle: string;

  @IsString()
  applicantPhone: string;

  // 個案資訊
  @IsString()
  clientName: string;

  @IsString()
  clientGender: string;

  @IsString()
  clientIdNumber: string;

  @IsDateString()
  clientBirthday: string;

  @IsString()
  clientAddress: string;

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
