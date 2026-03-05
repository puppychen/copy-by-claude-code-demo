import { IsInt, IsOptional, IsString, Min, Max } from 'class-validator';

export class CreateBSRSRecordDto {
  @IsString()
  userId: string;

  @IsInt()
  @Min(0)
  @Max(4)
  q1: number; // 睡眠困難

  @IsInt()
  @Min(0)
  @Max(4)
  q2: number; // 感覺緊張不安

  @IsInt()
  @Min(0)
  @Max(4)
  q3: number; // 覺得容易苦惱或動怒

  @IsInt()
  @Min(0)
  @Max(4)
  q4: number; // 感覺憂鬱、心情低落

  @IsInt()
  @Min(0)
  @Max(4)
  q5: number; // 覺得比不上別人

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(4)
  q6?: number; // 有自殺的想法 (選填)
}

export class BSRSQueryDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsString()
  riskLevel?: string;

  @IsOptional()
  @IsString()
  search?: string;
}
