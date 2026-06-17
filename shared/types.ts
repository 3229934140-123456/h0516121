export type UserRole = 'lawyer' | 'client' | 'admin';

export type PracticeArea = 'marriage' | 'labor' | 'commercial' | 'criminal' | 'other';

export type FeeType = 'hourly' | 'fixed';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type CaseStatus = 'consulting' | 'accepted' | 'in_progress' | 'closed';

export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export type PhaseStatus = 'pending' | 'in_progress' | 'paid';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  createdAt: string;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

export interface LawyerProfile {
  id: string;
  userId: string;
  firm: string;
  practiceAreas: PracticeArea[];
  serviceRegions: string[];
  feeType: FeeType;
  feeAmount: number;
  bio: string;
  licenseImage?: string;
  verified: boolean;
  verificationStatus: VerificationStatus;
  rejectionReason?: string;
  rating: number;
  yearsOfExperience: number;
}

export interface ClientProfile {
  id: string;
  userId: string;
}

export interface LawyerWithProfile extends User {
  profile: LawyerProfile;
}

export interface Appointment {
  id: string;
  lawyerId: string;
  clientId: string;
  appointmentTime: string;
  duration: number;
  isFree: boolean;
  fee: number;
  caseSummary: string;
  materials: CaseFile[];
  status: AppointmentStatus;
  createdAt: string;
  lawyerName?: string;
  clientName?: string;
}

export interface CaseFile {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
}

export interface CaseNode {
  id: string;
  title: string;
  date?: string;
  description?: string;
  completed: boolean;
  createdAt: string;
}

export interface FeePhase {
  id: string;
  name: string;
  amount: number;
  deadline?: string;
  status: PhaseStatus;
  paidAt?: string;
  remark?: string;
}

export interface VerificationHistoryRecord {
  id: string;
  lawyerUserId: string;
  action: 'submit' | 'approve' | 'reject';
  handledBy?: string;
  handledByName?: string;
  timestamp: string;
  rejectionReason?: string;
  licenseImage?: string;
}

export interface PaymentRecord {
  id: string;
  phaseId?: string;
  amount: number;
  paidAt?: string;
  remark?: string;
}

export interface ConsultationRecord {
  id: string;
  caseId: string;
  content: string;
  createdAt: string;
}

export interface LegalCase {
  id: string;
  lawyerId: string;
  clientId: string;
  appointmentId?: string;
  title: string;
  description: string;
  initialConsultation?: {
    fee: number;
    isFree: boolean;
    appointmentTime: string;
    duration: number;
  };
  status: CaseStatus;
  totalFee: number;
  paymentStatus: PaymentStatus;
  paymentRecords: PaymentRecord[];
  feePhases: FeePhase[];
  materials: CaseFile[];
  nodes: CaseNode[];
  consultationRecords: ConsultationRecord[];
  createdAt: string;
  updatedAt: string;
  lawyerName?: string;
  clientName?: string;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface RegisterRequest {
  role: UserRole;
  name: string;
  phone: string;
  email?: string;
  password: string;
  firm?: string;
  practiceAreas?: PracticeArea[];
  serviceRegions?: string[];
  feeType?: FeeType;
  feeAmount?: number;
  bio?: string;
  licenseImage?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  profile?: LawyerProfile | ClientProfile;
}

export const PRACTICE_AREA_LABELS: Record<PracticeArea, string> = {
  marriage: '婚姻家庭',
  labor: '劳动纠纷',
  commercial: '商业合同',
  criminal: '刑事辩护',
  other: '其他',
};

export const FEE_TYPE_LABELS: Record<FeeType, string> = {
  hourly: '按小时收费',
  fixed: '固定费用',
};

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: '待确认',
  confirmed: '已确认',
  completed: '已完成',
  cancelled: '已取消',
};

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  consulting: '咨询中',
  accepted: '已受理',
  in_progress: '跟进中',
  closed: '已结案',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: '待收款',
  partial: '部分收款',
  paid: '已收齐',
};

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  pending: '待核验',
  verified: '已核验',
  rejected: '未通过',
};

export const PHASE_STATUS_LABELS: Record<PhaseStatus, string> = {
  pending: '待支付',
  in_progress: '部分支付',
  paid: '已支付',
};

export const CITIES = ['北京', '上海', '广州', '深圳', '杭州', '南京', '成都', '武汉', '西安', '重庆'];
