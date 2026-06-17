import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { DEMO_PASSWORD_HASH } from './utils/password.js';
import type {
  UserWithPassword,
  LawyerProfile,
  ClientProfile,
  Appointment,
  LegalCase,
  PracticeArea,
  FeeType,
  CaseNode,
  PaymentRecord,
  CaseFile,
  ConsultationRecord,
  FeePhase,
  PhaseStatus,
  VerificationHistoryRecord,
} from '../../shared/types.js';
import { PHASE_STATUS_LABELS } from '../../shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface Database {
  users: UserWithPassword[];
  lawyerProfiles: LawyerProfile[];
  clientProfiles: ClientProfile[];
  appointments: Appointment[];
  legalCases: LegalCase[];
  verificationHistory: VerificationHistoryRecord[];
}

let db: Database;

function ensureDirOnly() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function ensureDataDir() {
  ensureDirOnly();
  if (!fs.existsSync(DB_FILE)) {
    seedDatabase();
  }
}

function loadDatabase() {
  ensureDataDir();
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  db = JSON.parse(raw);
}

function saveDatabase() {
  ensureDirOnly();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function seedDatabase() {
  const users: UserWithPassword[] = [
    {
      id: 'u_admin_1',
      role: 'admin',
      name: '系统管理员',
      phone: '13000000001',
      passwordHash: DEMO_PASSWORD_HASH,
      createdAt: '2025-01-01T00:00:00Z',
    },
    {
      id: 'u_lawyer_1',
      role: 'lawyer',
      name: '张明远',
      phone: '13800000001',
      email: 'zhang@law.com',
      passwordHash: DEMO_PASSWORD_HASH,
      createdAt: '2025-01-15T09:00:00Z',
    },
    {
      id: 'u_lawyer_2',
      role: 'lawyer',
      name: '李思琪',
      phone: '13800000002',
      email: 'li@law.com',
      passwordHash: DEMO_PASSWORD_HASH,
      createdAt: '2025-02-10T10:00:00Z',
    },
    {
      id: 'u_lawyer_3',
      role: 'lawyer',
      name: '王建国',
      phone: '13800000003',
      email: 'wang@law.com',
      passwordHash: DEMO_PASSWORD_HASH,
      createdAt: '2025-03-05T11:00:00Z',
    },
    {
      id: 'u_lawyer_4',
      role: 'lawyer',
      name: '陈文博',
      phone: '13800000004',
      email: 'chenwenbo@law.com',
      passwordHash: DEMO_PASSWORD_HASH,
      createdAt: '2026-06-10T14:00:00Z',
    },
    {
      id: 'u_client_1',
      role: 'client',
      name: '陈女士',
      phone: '13900000001',
      email: 'chen@email.com',
      passwordHash: DEMO_PASSWORD_HASH,
      createdAt: '2025-04-01T14:00:00Z',
    },
    {
      id: 'u_client_2',
      role: 'client',
      name: '刘先生',
      phone: '13900000002',
      email: 'liu@email.com',
      passwordHash: DEMO_PASSWORD_HASH,
      createdAt: '2025-04-15T15:00:00Z',
    },
  ];

  const lawyerProfiles: LawyerProfile[] = [
    {
      id: 'lp_1',
      userId: 'u_lawyer_1',
      firm: '北京市正义律师事务所',
      practiceAreas: ['marriage', 'labor'] as PracticeArea[],
      serviceRegions: ['北京', '天津'],
      feeType: 'hourly' as FeeType,
      feeAmount: 800,
      bio: '执业12年，专注于婚姻家庭及劳动争议领域，处理过上千起案件，以专业细致的态度为当事人争取最大权益。',
      verified: true,
      verificationStatus: 'verified',
      rating: 4.9,
      yearsOfExperience: 12,
      licenseImage: '/uploads/license_zhangmingyuan.jpg',
    },
    {
      id: 'lp_2',
      userId: 'u_lawyer_2',
      firm: '上海恒信律师事务所',
      practiceAreas: ['commercial', 'criminal'] as PracticeArea[],
      serviceRegions: ['上海', '杭州', '南京'],
      feeType: 'fixed' as FeeType,
      feeAmount: 5000,
      bio: '法学博士，曾任职于知名企业法务部，精通商业合同谈判与刑事辩护，善于处理复杂疑难案件。',
      verified: true,
      verificationStatus: 'verified',
      rating: 4.8,
      yearsOfExperience: 8,
      licenseImage: '/uploads/license_lisiqi.jpg',
    },
    {
      id: 'lp_3',
      userId: 'u_lawyer_3',
      firm: '广州公明律师事务所',
      practiceAreas: ['commercial', 'labor', 'other'] as PracticeArea[],
      serviceRegions: ['广州', '深圳'],
      feeType: 'hourly' as FeeType,
      feeAmount: 600,
      bio: '资深律师，20年执业经验，擅长商业纠纷、劳资争议及各类民事案件，办案严谨务实。',
      verified: true,
      verificationStatus: 'verified',
      rating: 5.0,
      yearsOfExperience: 20,
      licenseImage: '/uploads/license_wangjianguo.jpg',
    },
    {
      id: 'lp_4',
      userId: 'u_lawyer_4',
      firm: '深圳市诚信律师事务所',
      practiceAreas: ['marriage', 'commercial'] as PracticeArea[],
      serviceRegions: ['深圳', '广州'],
      feeType: 'hourly' as FeeType,
      feeAmount: 700,
      bio: '执业5年，专注于婚姻家庭和商业合同领域，办案认真负责。',
      verified: false,
      verificationStatus: 'pending',
      rating: 5.0,
      yearsOfExperience: 5,
      licenseImage: '/uploads/license_chenwenbo.jpg',
    },
  ];

  const clientProfiles: ClientProfile[] = [
    { id: 'cp_1', userId: 'u_client_1' },
    { id: 'cp_2', userId: 'u_client_2' },
  ];

  const appointments: Appointment[] = [
    {
      id: 'apt_1',
      lawyerId: 'u_lawyer_1',
      clientId: 'u_client_1',
      appointmentTime: '2026-06-20T10:00:00Z',
      duration: 60,
      isFree: false,
      fee: 800,
      caseSummary: '离婚财产分割咨询，涉及房产和子女抚养权问题',
      materials: [] as CaseFile[],
      status: 'confirmed',
      createdAt: '2026-06-10T08:00:00Z',
    },
    {
      id: 'apt_2',
      lawyerId: 'u_lawyer_2',
      clientId: 'u_client_2',
      appointmentTime: '2026-06-22T14:00:00Z',
      duration: 90,
      isFree: false,
      fee: 5000,
      caseSummary: '公司合同纠纷，对方拖欠货款200万',
      materials: [] as CaseFile[],
      status: 'pending',
      createdAt: '2026-06-15T09:30:00Z',
    },
    {
      id: 'apt_3',
      lawyerId: 'u_lawyer_1',
      clientId: 'u_client_2',
      appointmentTime: '2026-06-10T15:00:00Z',
      duration: 60,
      isFree: true,
      fee: 0,
      caseSummary: '劳动纠纷免费咨询，公司无故辞退',
      materials: [] as CaseFile[],
      status: 'completed',
      createdAt: '2026-06-05T11:00:00Z',
    },
  ];

  const nodes: CaseNode[] = [
    {
      id: 'node_1',
      title: '初次会谈',
      date: '2026-06-12',
      description: '与当事人面谈，了解案件细节，收集证据材料',
      completed: true,
      createdAt: '2026-06-10T10:00:00Z',
    },
    {
      id: 'node_2',
      title: '提交立案材料',
      date: '2026-06-25',
      description: '准备起诉状及证据清单，向法院提交立案',
      completed: false,
      createdAt: '2026-06-10T10:00:00Z',
    },
    {
      id: 'node_3',
      title: '开庭审理',
      date: '2026-07-20',
      description: '法院一审开庭',
      completed: false,
      createdAt: '2026-06-10T10:00:00Z',
    },
  ];

  const paymentRecords: PaymentRecord[] = [
    {
      id: 'pay_1',
      phaseId: 'phase_1',
      amount: 5000,
      paidAt: '2026-06-12',
      remark: '前期咨询费全额收取',
    },
  ];

  const consultationRecords: ConsultationRecord[] = [
    {
      id: 'rec_1',
      caseId: 'case_1',
      content: '当事人陈女士因与丈夫感情破裂提出离婚，双方在房产分割及子女抚养权问题上存在较大争议。初步建议收集共同财产证据，评估子女抚养条件。',
      createdAt: '2026-06-12T17:00:00Z',
    },
  ];

  const materials: CaseFile[] = [
    {
      id: 'file_1',
      name: '结婚证复印件.pdf',
      url: '/uploads/placeholder.pdf',
      uploadedAt: '2026-06-11T10:00:00Z',
    },
    {
      id: 'file_2',
      name: '房产证照片.jpg',
      url: '/uploads/placeholder.jpg',
      uploadedAt: '2026-06-11T10:05:00Z',
    },
  ];

  const feePhasesCase1: FeePhase[] = [
    {
      id: 'phase_1',
      name: '前期咨询费',
      amount: 5000,
      status: 'paid',
      paidAt: '2026-06-12',
    },
    {
      id: 'phase_2',
      name: '立案费',
      amount: 8000,
      status: 'pending',
    },
    {
      id: 'phase_3',
      name: '开庭代理费',
      amount: 12000,
      status: 'pending',
    },
    {
      id: 'phase_4',
      name: '尾款',
      amount: 5000,
      status: 'pending',
    },
  ];

  const feePhasesCase2: FeePhase[] = [
    {
      id: 'phase_5',
      name: '前期咨询费',
      amount: 3000,
      status: 'paid',
      paidAt: '2026-06-16',
    },
    {
      id: 'phase_6',
      name: '立案费',
      amount: 5000,
      status: 'in_progress',
    },
    {
      id: 'phase_7',
      name: '开庭代理费',
      amount: 10000,
      status: 'pending',
    },
    {
      id: 'phase_8',
      name: '尾款',
      amount: 2000,
      status: 'pending',
    },
  ];

  const legalCases: LegalCase[] = [
    {
      id: 'case_1',
      lawyerId: 'u_lawyer_1',
      clientId: 'u_client_1',
      appointmentId: 'apt_3',
      title: '离婚财产分割与抚养权纠纷',
      description: '陈女士离婚案，涉及北京朝阳区一套房产及8岁子女抚养权。',
      initialConsultation: {
        fee: 0,
        isFree: true,
        appointmentTime: '2026-06-10T15:00:00Z',
        duration: 60,
      },
      status: 'in_progress',
      totalFee: 30000,
      paymentStatus: 'partial',
      paymentRecords,
      feePhases: feePhasesCase1,
      materials,
      nodes,
      consultationRecords,
      createdAt: '2026-06-10T12:00:00Z',
      updatedAt: '2026-06-15T09:00:00Z',
    },
    {
      id: 'case_2',
      lawyerId: 'u_lawyer_3',
      clientId: 'u_client_2',
      title: '劳动争议-违法解除劳动合同',
      description: '刘先生被公司无故辞退，要求支付经济赔偿金及未发工资。',
      status: 'consulting',
      totalFee: 20000,
      paymentStatus: 'partial',
      paymentRecords: [
        {
          id: 'pay_2',
          phaseId: 'phase_5',
          amount: 3000,
          paidAt: '2026-06-16',
          remark: '前期咨询费',
        },
        {
          id: 'pay_3',
          phaseId: 'phase_6',
          amount: 2000,
          paidAt: '2026-06-17',
          remark: '立案费首笔',
        },
      ],
      feePhases: feePhasesCase2,
      materials: [],
      nodes: [],
      consultationRecords: [],
      createdAt: '2026-06-16T14:00:00Z',
      updatedAt: '2026-06-17T10:00:00Z',
    },
  ];

  const verificationHistory: VerificationHistoryRecord[] = [
    {
      id: 'vh_1',
      lawyerUserId: 'u_lawyer_1',
      action: 'approve',
      handledBy: 'u_admin_1',
      handledByName: '系统管理员',
      timestamp: '2025-01-20T10:00:00Z',
      licenseImage: '/uploads/license_zhangmingyuan.jpg',
    },
    {
      id: 'vh_2',
      lawyerUserId: 'u_lawyer_2',
      action: 'approve',
      handledBy: 'u_admin_1',
      handledByName: '系统管理员',
      timestamp: '2025-02-15T14:30:00Z',
      licenseImage: '/uploads/license_lisiqi.jpg',
    },
    {
      id: 'vh_3',
      lawyerUserId: 'u_lawyer_3',
      action: 'approve',
      handledBy: 'u_admin_1',
      handledByName: '系统管理员',
      timestamp: '2025-03-10T09:00:00Z',
      licenseImage: '/uploads/license_wangjianguo.jpg',
    },
    {
      id: 'vh_4',
      lawyerUserId: 'u_lawyer_4',
      action: 'submit',
      timestamp: '2026-06-15T16:00:00Z',
      licenseImage: '/uploads/license_chenwenbo.jpg',
    },
  ];

  db = { users, lawyerProfiles, clientProfiles, appointments, legalCases, verificationHistory };
  saveDatabase();
}

export function initDb() {
  loadDatabase();
}

export function getAllUsers(): UserWithPassword[] {
  return db.users;
}

export function findUserByPhone(phone: string): UserWithPassword | undefined {
  return db.users.find((u) => u.phone === phone);
}

export function findUserById(id: string): UserWithPassword | undefined {
  return db.users.find((u) => u.id === id);
}

export function createUser(user: UserWithPassword): UserWithPassword {
  db.users.push(user);
  saveDatabase();
  return user;
}

export function getLawyerProfileByUserId(userId: string): LawyerProfile | undefined {
  return db.lawyerProfiles.find((p) => p.userId === userId);
}

export function getLawyerProfileById(id: string): LawyerProfile | undefined {
  return db.lawyerProfiles.find((p) => p.id === id);
}

export function createLawyerProfile(profile: LawyerProfile): LawyerProfile {
  db.lawyerProfiles.push(profile);
  saveDatabase();
  return profile;
}

export function updateLawyerProfile(userId: string, updates: Partial<LawyerProfile>): LawyerProfile | undefined {
  const idx = db.lawyerProfiles.findIndex((p) => p.userId === userId);
  if (idx === -1) return undefined;

  const currentProfile = db.lawyerProfiles[idx];
  const hasLicenseImageChange = updates.licenseImage !== undefined &&
    updates.licenseImage !== currentProfile.licenseImage;

  if (hasLicenseImageChange && currentProfile.verificationStatus !== 'pending') {
    updates.verificationStatus = 'pending';
    updates.rejectionReason = undefined;

    addVerificationHistory({
      lawyerUserId: userId,
      action: 'submit',
      timestamp: new Date().toISOString(),
      licenseImage: updates.licenseImage,
    });
  }

  db.lawyerProfiles[idx] = { ...currentProfile, ...updates };
  saveDatabase();
  return db.lawyerProfiles[idx];
}

export function getClientProfileByUserId(userId: string): ClientProfile | undefined {
  return db.clientProfiles.find((p) => p.userId === userId);
}

export function createClientProfile(profile: ClientProfile): ClientProfile {
  db.clientProfiles.push(profile);
  saveDatabase();
  return profile;
}

export function getAllLawyers(
  filters?: { area?: string; region?: string; feeType?: string },
  includeUnverified: boolean = false
): Array<{ user: UserWithPassword; profile: LawyerProfile }> {
  return db.lawyerProfiles
    .filter((p) => {
      if (!includeUnverified) {
        if (!p.verified || p.verificationStatus !== 'verified') return false;
      }
      if (filters?.area && filters.area !== 'all' && !p.practiceAreas.includes(filters.area as PracticeArea)) return false;
      if (filters?.region && filters.region !== 'all' && !p.serviceRegions.includes(filters.region)) return false;
      if (filters?.feeType && filters.feeType !== 'all' && p.feeType !== filters.feeType) return false;
      return true;
    })
    .map((profile) => {
      const user = db.users.find((u) => u.id === profile.userId)!;
      return { user, profile };
    });
}

export function getLawyerWithProfile(userId: string): { user: UserWithPassword; profile: LawyerProfile } | undefined {
  const profile = getLawyerProfileByUserId(userId);
  if (!profile) return undefined;
  const user = findUserById(userId);
  if (!user) return undefined;
  return { user, profile };
}

export function getAppointments(filters?: { lawyerId?: string; clientId?: string }): Appointment[] {
  return db.appointments
    .filter((a) => {
      if (filters?.lawyerId && a.lawyerId !== filters.lawyerId) return false;
      if (filters?.clientId && a.clientId !== filters.clientId) return false;
      return true;
    })
    .map((a) => ({
      ...a,
      lawyerName: findUserById(a.lawyerId)?.name,
      clientName: findUserById(a.clientId)?.name,
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getAppointmentById(id: string): Appointment | undefined {
  const a = db.appointments.find((x) => x.id === id);
  if (!a) return undefined;
  return {
    ...a,
    lawyerName: findUserById(a.lawyerId)?.name,
    clientName: findUserById(a.clientId)?.name,
  };
}

export function createAppointment(appointment: Appointment): Appointment {
  db.appointments.push(appointment);
  saveDatabase();
  return appointment;
}

export function updateAppointment(id: string, updates: Partial<Appointment>): Appointment | undefined {
  const idx = db.appointments.findIndex((a) => a.id === id);
  if (idx === -1) return undefined;
  db.appointments[idx] = { ...db.appointments[idx], ...updates };
  saveDatabase();
  return getAppointmentById(id);
}

export function createCaseFromAppointment(appointmentId: string, customTitle?: string): LegalCase | undefined {
  const appointment = db.appointments.find((a) => a.id === appointmentId);
  if (!appointment) return undefined;

  const caseId = newId('case');
  const now = new Date().toISOString();

  const consultationRecord: ConsultationRecord = {
    id: newId('rec'),
    caseId,
    content: `初次咨询：${appointment.caseSummary}。咨询费用：${appointment.isFree ? '免费' : `${appointment.fee}元`}，时长：${appointment.duration}分钟。`,
    createdAt: now,
  };

  const initialNode: CaseNode = {
    id: newId('node'),
    title: '初次咨询',
    date: appointment.appointmentTime,
    description: appointment.caseSummary,
    completed: true,
    createdAt: now,
  };

  const caseTitle = customTitle?.trim() || (appointment.caseSummary.length > 30
    ? appointment.caseSummary.slice(0, 30) + '...'
    : appointment.caseSummary || `${findUserById(appointment.clientId)?.name || '当事人'}的案件`);

  const legalCase: LegalCase = {
    id: caseId,
    lawyerId: appointment.lawyerId,
    clientId: appointment.clientId,
    appointmentId: appointment.id,
    title: caseTitle,
    description: appointment.caseSummary,
    initialConsultation: {
      fee: appointment.fee,
      isFree: appointment.isFree,
      appointmentTime: appointment.appointmentTime,
      duration: appointment.duration,
    },
    status: 'consulting',
    totalFee: appointment.fee,
    paymentStatus: appointment.fee === 0 ? 'unpaid' : 'unpaid',
    paymentRecords: [],
    feePhases: [] as FeePhase[],
    materials: [...appointment.materials],
    nodes: [initialNode],
    consultationRecords: [consultationRecord],
    createdAt: now,
    updatedAt: now,
  };

  db.legalCases.push(legalCase);
  saveDatabase();
  return getCaseById(caseId);
}

export function getCases(filters?: { lawyerId?: string; clientId?: string }): LegalCase[] {
  return db.legalCases
    .filter((c) => {
      if (filters?.lawyerId && c.lawyerId !== filters.lawyerId) return false;
      if (filters?.clientId && c.clientId !== filters.clientId) return false;
      return true;
    })
    .map((c) => ({
      ...c,
      lawyerName: findUserById(c.lawyerId)?.name,
      clientName: findUserById(c.clientId)?.name,
    }))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getCaseById(id: string): LegalCase | undefined {
  const c = db.legalCases.find((x) => x.id === id);
  if (!c) return undefined;
  return {
    ...c,
    lawyerName: findUserById(c.lawyerId)?.name,
    clientName: findUserById(c.clientId)?.name,
  };
}

export function createCase(c: LegalCase): LegalCase {
  db.legalCases.push(c);
  saveDatabase();
  return c;
}

export function updateCase(id: string, updates: Partial<LegalCase>): LegalCase | undefined {
  const idx = db.legalCases.findIndex((c) => c.id === id);
  if (idx === -1) return undefined;
  db.legalCases[idx] = { ...db.legalCases[idx], ...updates, updatedAt: new Date().toISOString() };
  saveDatabase();
  return getCaseById(id);
}

function recalculateCaseFee(caseId: string): void {
  const c = db.legalCases.find((x) => x.id === caseId);
  if (!c) return;

  for (const phase of c.feePhases) {
    const phasePaid = c.paymentRecords
      .filter((r) => r.phaseId === phase.id)
      .reduce((s, r) => s + r.amount, 0);

    if (phasePaid <= 0) {
      phase.status = 'pending';
      phase.paidAt = undefined;
    } else if (phasePaid < phase.amount) {
      phase.status = 'in_progress';
    } else {
      phase.status = 'paid';
      const lastPayment = c.paymentRecords
        .filter((r) => r.phaseId === phase.id)
        .sort((a, b) => (b.paidAt || '').localeCompare(a.paidAt || ''))[0];
      phase.paidAt = lastPayment?.paidAt;
    }
  }

  const totalFee = c.feePhases.reduce((s, p) => s + p.amount, 0);
  const totalPaid = c.paymentRecords.reduce((s, r) => s + r.amount, 0);

  const allPaid = c.feePhases.length > 0 && c.feePhases.every((p) => p.status === 'paid');
  const hasPartial = c.feePhases.some((p) => p.status === 'in_progress');
  const hasAnyPayment = totalPaid > 0;

  let paymentStatus: 'unpaid' | 'partial' | 'paid' = 'unpaid';
  if (allPaid) {
    paymentStatus = 'paid';
  } else if (hasPartial || hasAnyPayment) {
    paymentStatus = 'partial';
  } else {
    paymentStatus = 'unpaid';
  }

  c.totalFee = totalFee;
  c.paymentStatus = paymentStatus;
  c.updatedAt = new Date().toISOString();
}

export function addCaseNode(caseId: string, node: CaseNode): LegalCase | undefined {
  const c = db.legalCases.find((x) => x.id === caseId);
  if (!c) return undefined;
  c.nodes.push(node);
  c.updatedAt = new Date().toISOString();
  saveDatabase();
  return getCaseById(caseId);
}

export function updateCaseNode(caseId: string, nodeId: string, updates: Partial<CaseNode>): LegalCase | undefined {
  const c = db.legalCases.find((x) => x.id === caseId);
  if (!c) return undefined;
  const idx = c.nodes.findIndex((n) => n.id === nodeId);
  if (idx === -1) return undefined;
  c.nodes[idx] = { ...c.nodes[idx], ...updates };
  c.updatedAt = new Date().toISOString();
  saveDatabase();
  return getCaseById(caseId);
}

export function addFeePhase(caseId: string, phase: FeePhase): LegalCase | undefined {
  if (typeof phase.amount !== 'number' || isNaN(phase.amount) || phase.amount <= 0) {
    throw new Error('阶段金额必须大于0');
  }

  const c = db.legalCases.find((x) => x.id === caseId);
  if (!c) return undefined;

  c.feePhases.push(phase);
  recalculateCaseFee(caseId);
  saveDatabase();
  return getCaseById(caseId);
}

export function updateFeePhase(caseId: string, phaseId: string, updates: Partial<FeePhase>): LegalCase | undefined {
  if (updates.amount !== undefined) {
    if (typeof updates.amount !== 'number' || isNaN(updates.amount) || updates.amount <= 0) {
      throw new Error('阶段金额必须大于0');
    }
  }

  const c = db.legalCases.find((x) => x.id === caseId);
  if (!c) return undefined;

  const idx = c.feePhases.findIndex((p) => p.id === phaseId);
  if (idx === -1) return undefined;

  if (updates.amount !== undefined && updates.amount < c.feePhases[idx].amount) {
    const phasePaid = c.paymentRecords
      .filter((r) => r.phaseId === phaseId)
      .reduce((s, r) => s + r.amount, 0);
    if (phasePaid > updates.amount) {
      throw new Error(`该阶段已收款 ¥${phasePaid}，新金额不能低于已收金额`);
    }
  }

  c.feePhases[idx] = { ...c.feePhases[idx], ...updates };
  recalculateCaseFee(caseId);
  saveDatabase();
  return getCaseById(caseId);
}

export function deleteFeePhase(caseId: string, phaseId: string): LegalCase | undefined {
  const c = db.legalCases.find((x) => x.id === caseId);
  if (!c) return undefined;

  const hasPayments = c.paymentRecords.some((r) => r.phaseId === phaseId);
  if (hasPayments) {
    throw new Error('该阶段已有收款记录，无法删除');
  }

  c.feePhases = c.feePhases.filter((p) => p.id !== phaseId);
  recalculateCaseFee(caseId);
  saveDatabase();
  return getCaseById(caseId);
}

export function addPaymentRecord(caseId: string, record: PaymentRecord): LegalCase | undefined {
  const c = db.legalCases.find((x) => x.id === caseId);
  if (!c) return undefined;

  c.paymentRecords.push(record);

  if (record.phaseId) {
    const phaseIdx = c.feePhases.findIndex((p) => p.id === record.phaseId);
    if (phaseIdx !== -1) {
      const phase = c.feePhases[phaseIdx];
      const phasePayments = c.paymentRecords
        .filter((r) => r.phaseId === record.phaseId)
        .reduce((s, r) => s + r.amount, 0);
      let status: PhaseStatus = 'pending';
      if (phasePayments >= phase.amount) {
        status = 'paid';
      } else if (phasePayments > 0) {
        status = 'in_progress';
      }
      c.feePhases[phaseIdx] = {
        ...phase,
        status,
        paidAt: status === 'paid' ? (record.paidAt || new Date().toISOString()) : phase.paidAt,
      };
    }
  }

  recalculateCaseFee(caseId);
  saveDatabase();
  return getCaseById(caseId);
}

export function addConsultationRecord(caseId: string, record: ConsultationRecord): LegalCase | undefined {
  const c = db.legalCases.find((x) => x.id === caseId);
  if (!c) return undefined;
  c.consultationRecords.push(record);
  c.updatedAt = new Date().toISOString();
  saveDatabase();
  return getCaseById(caseId);
}

export function addCaseFile(caseId: string, file: CaseFile): LegalCase | undefined {
  const c = db.legalCases.find((x) => x.id === caseId);
  if (!c) return undefined;
  c.materials.push(file);
  c.updatedAt = new Date().toISOString();
  saveDatabase();
  return getCaseById(caseId);
}

export function getCasesByAppointmentId(appointmentId: string): LegalCase | undefined {
  return db.legalCases.find((c) => c.appointmentId === appointmentId);
}

export function getPendingVerifications(): Array<{ user: UserWithPassword; profile: LawyerProfile }> {
  return db.lawyerProfiles
    .filter((p) => p.verificationStatus === 'pending')
    .map((profile) => {
      const user = db.users.find((u) => u.id === profile.userId)!;
      return { user, profile };
    });
}

export function addVerificationHistory(record: Omit<VerificationHistoryRecord, 'id'>): VerificationHistoryRecord {
  const newRecord = { ...record, id: newId('vh') };
  db.verificationHistory.push(newRecord);
  saveDatabase();
  return newRecord;
}

export function getVerificationHistoryByLawyer(lawyerUserId: string): VerificationHistoryRecord[] {
  return db.verificationHistory.filter(r => r.lawyerUserId === lawyerUserId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function getAllVerificationHistory(limit = 20): VerificationHistoryRecord[] {
  return [...db.verificationHistory]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);
}

export function verifyLawyer(
  userId: string,
  action: 'approve' | 'reject',
  reason?: string,
  handledBy?: string,
  handledByName?: string
): LawyerProfile | undefined {
  const profile = db.lawyerProfiles.find((p) => p.userId === userId);
  if (!profile) return undefined;

  if (action === 'approve') {
    profile.verified = true;
    profile.verificationStatus = 'verified';
    profile.rejectionReason = undefined;
  } else {
    profile.verified = false;
    profile.verificationStatus = 'rejected';
    profile.rejectionReason = reason;
  }

  addVerificationHistory({
    lawyerUserId: userId,
    action,
    handledBy,
    handledByName,
    timestamp: new Date().toISOString(),
    rejectionReason: reason,
    licenseImage: profile.licenseImage,
  });

  saveDatabase();
  return profile;
}

export function newId(prefix = ''): string {
  return prefix ? `${prefix}_${uuidv4().slice(0, 8)}` : uuidv4();
}

export function exportCaseFinance(caseId: string): string {
  const c = getCaseById(caseId);
  if (!c) throw new Error('案件不存在');

  const lawyerName = c.lawyerName || findUserById(c.lawyerId)?.name || '';
  const clientName = c.clientName || findUserById(c.clientId)?.name || '';

  let csv = '\uFEFF';
  csv += `案件名,当事人,律师,阶段,阶段金额,阶段状态,收款金额,收款日期,收款备注\n`;

  for (const phase of c.feePhases) {
    const phasePayments = c.paymentRecords.filter((r) => r.phaseId === phase.id);
    if (phasePayments.length === 0) {
      csv += `"${c.title}","${clientName}","${lawyerName}","${phase.name}",${phase.amount},${PHASE_STATUS_LABELS[phase.status]},,,\n`;
    } else {
      for (const payment of phasePayments) {
        csv += `"${c.title}","${clientName}","${lawyerName}","${phase.name}",${phase.amount},${PHASE_STATUS_LABELS[phase.status]},${payment.amount},${payment.paidAt || ''},${payment.remark || ''}\n`;
      }
    }
  }

  const unphasedPayments = c.paymentRecords.filter((r) => !r.phaseId);
  for (const payment of unphasedPayments) {
    csv += `"${c.title}","${clientName}","${lawyerName}","(未关联阶段)",,,${payment.amount},${payment.paidAt || ''},${payment.remark || ''}\n`;
  }

  const totalPaid = c.paymentRecords.reduce((s, r) => s + r.amount, 0);
  csv += `\n汇总,,,,"总额=${c.totalFee}","已收=${totalPaid}","待收=${c.totalFee - totalPaid}"\n`;

  return csv;
}
