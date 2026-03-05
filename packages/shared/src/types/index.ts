// User types
export enum Role {
  ADMIN = 'ADMIN',
  ORGANIZATION_STAFF = 'ORGANIZATION_STAFF',
  DEPARTMENT_STAFF = 'DEPARTMENT_STAFF',
}

export enum Permission {
  BUSINESS_WINDOW = 'BUSINESS_WINDOW',
  HEALTH_EDUCATION = 'HEALTH_EDUCATION',
  BSRS_SCALE = 'BSRS_SCALE',
  MEDICAL_INFO = 'MEDICAL_INFO',
  CHATBOT = 'CHATBOT',
  SYSTEM_INFO = 'SYSTEM_INFO',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  permissions: Permission[];
  organizationId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Organization types
export const ServiceTypes = [
  'HOME_MEDICAL',      // 居醫
  'DENTAL',            // 牙醫
  'HOME_NURSING',      // 居護
  'PHARMACY',          // 藥事
  'NUTRITION',         // 營養
  'PSYCHOLOGY',        // 心理
  'REHABILITATION',    // 復能
  'LONG_TERM_CARE',    // 長照
] as const;

export type ServiceType = typeof ServiceTypes[number];

export const ServiceTypeLabels: Record<ServiceType, string> = {
  HOME_MEDICAL: '居醫',
  DENTAL: '牙醫',
  HOME_NURSING: '居護',
  PHARMACY: '藥事',
  NUTRITION: '營養',
  PSYCHOLOGY: '心理',
  REHABILITATION: '復能',
  LONG_TERM_CARE: '長照',
};

export interface Organization {
  id: string;
  name: string;
  serviceTypes: ServiceType[];
  createdAt: Date;
  updatedAt: Date;
}

// Case types
export enum CaseStatus {
  PENDING = 'PENDING',
  DESIGNATED = 'DESIGNATED',
  ACCEPTED = 'ACCEPTED',
  CLOSED = 'CLOSED',
  INELIGIBLE = 'INELIGIBLE',
  NO_NEED = 'NO_NEED',
  DECEASED = 'DECEASED',
}

export const CaseStatusLabels: Record<CaseStatus, string> = {
  [CaseStatus.PENDING]: '待派案',
  [CaseStatus.DESIGNATED]: '指定派案',
  [CaseStatus.ACCEPTED]: '已接案',
  [CaseStatus.CLOSED]: '已結案',
  [CaseStatus.INELIGIBLE]: '不符合資格',
  [CaseStatus.NO_NEED]: '評估後無需求',
  [CaseStatus.DECEASED]: '已去世',
};

export interface Case {
  id: string;
  status: CaseStatus;
  serviceType: ServiceType;
  assignedOrgId?: string;
  assignedAt?: Date;
  applicantName: string;
  applicantOrg: string;
  applicantTitle: string;
  applicantPhone: string;
  clientName: string;
  clientGender: string;
  clientIdNumber: string;
  clientBirthday: Date;
  clientAddress: string;
  hasTube: boolean;
  tubeType?: string;
  caregiverName?: string;
  caregiverRelation?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Medical Organization types
export const MedicalOrgTypes = [
  'HOSPITAL',          // 醫院
  'WESTERN_MEDICINE',  // 西醫
  'CHINESE_MEDICINE',  // 中醫
  'DENTAL',            // 牙醫
  'PHARMACY',          // 藥局
  'CENTER',            // 中心
  'HEALTH_STATION',    // 衛生所
] as const;

export type MedicalOrgType = typeof MedicalOrgTypes[number];

export const MedicalOrgTypeLabels: Record<MedicalOrgType, string> = {
  HOSPITAL: '醫院',
  WESTERN_MEDICINE: '西醫',
  CHINESE_MEDICINE: '中醫',
  DENTAL: '牙醫',
  PHARMACY: '藥局',
  CENTER: '中心',
  HEALTH_STATION: '衛生所',
};

export const VaccineTypes = [
  'MPOX',              // M痘疫苗
  'BCG',               // 卡介苗
  'PNEUMOCOCCAL',      // 肺炎鏈球菌疫苗
  'FLU',               // 流感疫苗
  'ROUTINE',           // 常規疫苗
  'COVID',             // 新冠肺炎疫苗
  'HPV',               // HPV公費疫苗
] as const;

export type VaccineType = typeof VaccineTypes[number];

export interface MedicalOrganization {
  id: string;
  name: string;
  type: MedicalOrgType;
  address: string;
  phone?: string;
  vaccines: VaccineType[];
  services: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Chatbot types
export enum MatchType {
  EXACT = 'EXACT',
  PARTIAL = 'PARTIAL',
}

export enum ResponseType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  FLEX = 'FLEX',
}

export interface ChatbotResponse {
  id: string;
  type: ResponseType;
  content: string;
  order: number;
}

export interface ChatbotRule {
  id: string;
  keywords: string[];
  priority: number;
  matchType: MatchType;
  isEnabled: boolean;
  responses: ChatbotResponse[];
  createdAt: Date;
  updatedAt: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
