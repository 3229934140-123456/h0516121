## 1. 架构设计

```mermaid
graph TD
    A["客户端（React + TypeScript）"] --> B["前端状态管理（Zustand）"]
    A --> C["路由（React Router）"]
    A --> D["UI组件库（Tailwind CSS + Lucide Icons）"]
    A --> E["HTTP客户端（Fetch API）"]
    E --> F["后端API（Express + TypeScript）"]
    F --> G["认证中间件（JWT）"]
    F --> H["业务控制器"]
    H --> I["服务层"]
    I --> J["数据访问层"]
    J --> K["SQLite数据库"]
    F --> L["文件存储（本地文件系统）"]
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + React Router DOM@6 + TailwindCSS@3 + Zustand@4 + Lucide React
- **构建工具**：Vite@5
- **后端**：Express@4 + TypeScript + CORS + JWT认证
- **数据库**：SQLite（better-sqlite3），开发阶段使用本地文件数据库
- **文件上传**：Multer中间件处理multipart/form-data，文件存储于本地uploads目录
- **初始化工具**：vite-init（react-express-ts模板）

## 3. 路由定义

### 前端路由

| 路由路径 | 页面组件 | 权限 | 说明 |
|----------|----------|------|------|
| `/` | Home | 公开 | 首页/律师列表 |
| `/login` | Login | 公开 | 登录页 |
| `/register/lawyer` | LawyerRegister | 公开 | 律师注册认证 |
| `/register/client` | ClientRegister | 公开 | 当事人注册 |
| `/lawyer/:id` | LawyerDetail | 公开 | 律师详情+预约 |
| `/dashboard` | Dashboard | 登录用户 | 个人中心（根据角色展示不同内容） |
| `/appointments` | Appointments | 登录用户 | 预约列表 |
| `/appointments/:id` | AppointmentDetail | 登录用户 | 预约详情 |
| `/cases` | Cases | 登录用户 | 案件列表 |
| `/cases/:id` | CaseDetail | 登录用户 | 案件详情 |
| `/history` | ClientHistory | 当事人 | 当事人咨询历史 |

### 后端API路由

| 方法 | 路由 | 说明 | 权限 |
|------|------|------|------|
| POST | `/api/auth/register` | 用户注册（区分角色） | 公开 |
| POST | `/api/auth/login` | 用户登录 | 公开 |
| GET | `/api/auth/me` | 获取当前用户信息 | 登录 |
| GET | `/api/lawyers` | 获取律师列表（支持筛选） | 公开 |
| GET | `/api/lawyers/:id` | 获取律师详情 | 公开 |
| PUT | `/api/lawyers/profile` | 更新律师执业信息 | 律师 |
| POST | `/api/lawyers/verify` | 上传律师证 | 律师 |
| GET | `/api/appointments` | 获取预约列表 | 登录 |
| POST | `/api/appointments` | 创建预约 | 当事人 |
| PUT | `/api/appointments/:id` | 更新预约状态 | 律师/当事人 |
| GET | `/api/appointments/:id` | 获取预约详情 | 登录 |
| GET | `/api/cases` | 获取案件列表 | 登录 |
| GET | `/api/cases/:id` | 获取案件详情 | 登录 |
| PUT | `/api/cases/:id/accept` | 律师标记受理 | 律师 |
| POST | `/api/cases/:id/nodes` | 添加案件关键节点 | 律师 |
| PUT | `/api/cases/:id/nodes/:nodeId` | 更新节点 | 律师 |
| PUT | `/api/cases/:id/payment` | 更新收款状态 | 律师 |
| POST | `/api/cases/:id/records` | 添加咨询记录 | 律师 |
| GET | `/api/client/history` | 当事人历史记录 | 当事人 |
| POST | `/api/upload` | 文件上传 | 登录 |

## 4. API类型定义

```typescript
// 共享类型定义

export type UserRole = 'lawyer' | 'client' | 'admin';

export type PracticeArea = 'marriage' | 'labor' | 'commercial' | 'criminal' | 'other';

export type FeeType = 'hourly' | 'fixed';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type CaseStatus = 'consulting' | 'accepted' | 'in_progress' | 'closed';

export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  createdAt: string;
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
  rating: number;
  yearsOfExperience: number;
}

export interface ClientProfile {
  id: string;
  userId: string;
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
  materials: string[];
  status: AppointmentStatus;
  createdAt: string;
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

export interface PaymentRecord {
  id: string;
  amount: number;
  paidAt?: string;
  remark?: string;
}

export interface LegalCase {
  id: string;
  lawyerId: string;
  clientId: string;
  appointmentId?: string;
  title: string;
  description: string;
  status: CaseStatus;
  totalFee: number;
  paymentStatus: PaymentStatus;
  paymentRecords: PaymentRecord[];
  materials: CaseFile[];
  nodes: CaseNode[];
  consultationRecords: ConsultationRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface ConsultationRecord {
  id: string;
  caseId: string;
  content: string;
  createdAt: string;
}
```

## 5. 服务端架构

```mermaid
graph TD
    A["客户端请求"] --> B["Express路由层"]
    B --> C["认证中间件（JWT验证）"]
    C --> D["权限校验中间件"]
    D --> E["控制器（Controller）"]
    E --> F["业务服务层（Service）"]
    F --> G["数据访问层（Repository）"]
    G --> H["SQLite数据库"]
    B --> I["文件上传中间件（Multer）"]
    I --> J["文件系统存储"]
```

目录结构：
```
api/
├── src/
│   ├── index.ts              # Express应用入口
│   ├── routes/               # 路由定义
│   ├── controllers/          # 控制器
│   ├── services/             # 业务逻辑
│   ├── repositories/         # 数据访问
│   ├── middleware/           # 中间件（认证、权限、错误处理）
│   ├── types/                # TypeScript类型
│   └── utils/                # 工具函数
└── uploads/                  # 上传文件存储目录
```

## 6. 数据模型

### 6.1 ER图

```mermaid
erDiagram
    USER ||--o| LAWYER_PROFILE : has
    USER ||--o| CLIENT_PROFILE : has
    USER ||--o{ APPOINTMENT : "makes (client)"
    USER ||--o{ APPOINTMENT : "receives (lawyer)"
    APPOINTMENT ||--o| LEGAL_CASE : "becomes"
    USER ||--o{ LEGAL_CASE : "handles (lawyer)"
    USER ||--o{ LEGAL_CASE : "owns (client)"
    LEGAL_CASE ||--|{ CASE_NODE : has
    LEGAL_CASE ||--|{ PAYMENT_RECORD : has
    LEGAL_CASE ||--|{ CASE_FILE : has
    LEGAL_CASE ||--|{ CONSULTATION_RECORD : has
```

### 6.2 数据库DDL

```sql
-- 用户表
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('lawyer', 'client', 'admin')),
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT,
  password_hash TEXT NOT NULL,
  avatar TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 律师信息表
CREATE TABLE lawyer_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id),
  firm TEXT NOT NULL,
  practice_areas TEXT NOT NULL, -- JSON数组
  service_regions TEXT NOT NULL, -- JSON数组
  fee_type TEXT NOT NULL CHECK (fee_type IN ('hourly', 'fixed')),
  fee_amount REAL NOT NULL,
  bio TEXT,
  license_image TEXT,
  verified INTEGER NOT NULL DEFAULT 0,
  rating REAL NOT NULL DEFAULT 5.0,
  years_of_experience INTEGER NOT NULL DEFAULT 0
);

-- 当事人信息表
CREATE TABLE client_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id)
);

-- 预约表
CREATE TABLE appointments (
  id TEXT PRIMARY KEY,
  lawyer_id TEXT NOT NULL REFERENCES users(id),
  client_id TEXT NOT NULL REFERENCES users(id),
  appointment_time TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 60,
  is_free INTEGER NOT NULL DEFAULT 1,
  fee REAL NOT NULL DEFAULT 0,
  case_summary TEXT,
  materials TEXT, -- JSON数组
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 案件表
CREATE TABLE legal_cases (
  id TEXT PRIMARY KEY,
  lawyer_id TEXT NOT NULL REFERENCES users(id),
  client_id TEXT NOT NULL REFERENCES users(id),
  appointment_id TEXT REFERENCES appointments(id),
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'consulting' CHECK (status IN ('consulting', 'accepted', 'in_progress', 'closed')),
  total_fee REAL NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'partial', 'paid')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 案件关键节点表
CREATE TABLE case_nodes (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES legal_cases(id),
  title TEXT NOT NULL,
  node_date TEXT,
  description TEXT,
  completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 收款记录表
CREATE TABLE payment_records (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES legal_cases(id),
  amount REAL NOT NULL,
  paid_at TEXT,
  remark TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 案件文件表
CREATE TABLE case_files (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES legal_cases(id),
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 咨询记录表
CREATE TABLE consultation_records (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES legal_cases(id),
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 创建索引
CREATE INDEX idx_appointments_lawyer ON appointments(lawyer_id);
CREATE INDEX idx_appointments_client ON appointments(client_id);
CREATE INDEX idx_cases_lawyer ON legal_cases(lawyer_id);
CREATE INDEX idx_cases_client ON legal_cases(client_id);
CREATE INDEX idx_case_nodes_case ON case_nodes(case_id);
CREATE INDEX idx_payments_case ON payment_records(case_id);
CREATE INDEX idx_files_case ON case_files(case_id);
CREATE INDEX idx_records_case ON consultation_records(case_id);
```

### 6.3 初始Mock数据

平台将包含以下初始演示数据：
- 3名律师（覆盖婚姻、劳动、商业、刑事等方向）
- 2名当事人
- 若干预约和案件示例数据，包含不同状态
