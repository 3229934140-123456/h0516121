import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Briefcase,
  DollarSign,
  ChevronRight,
  Clock,
  User,
  FileText,
  Plus,
  AlertCircle,
  AlertTriangle,
  Shield,
  Upload,
  X,
  CheckCircle,
  XCircle,
  Users,
  Eye,
  History,
} from 'lucide-react';
import { appointmentApi, caseApi, lawyerApi, adminApi, uploadApi } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import StatusBadge from '@/components/StatusBadge';
import Layout from '@/components/Layout';
import type { Appointment, LegalCase, LawyerProfile, VerificationHistoryRecord } from '../../shared/types';
import { PRACTICE_AREA_LABELS } from '../../shared/types';
import { cn } from '@/lib/utils';

interface ReminderItem {
  caseId: string;
  caseTitle: string;
  nodeId: string;
  nodeTitle: string;
  date: string;
  type: 'overdue' | 'upcoming';
}

interface DashboardStats {
  pendingVerifications: number;
  totalLawyers: number;
  verifiedLawyers: number;
  rejectedLawyers: number;
  recentHistory: VerificationHistoryRecord[];
}

const ACTION_LABELS: Record<string, string> = {
  submit: '提交核验',
  approve: '通过核验',
  reject: '驳回核验',
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingLawyers, setPendingLawyers] = useState<Array<{ user: any; profile: LawyerProfile }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      setLoading(true);
      try {
        const [statsData, pendingData] = await Promise.all([
          adminApi.getDashboardStats(),
          adminApi.pendingVerifications(),
        ]);
        setStats(statsData);
        setPendingLawyers(pendingData);
      } catch (error) {
        console.error('获取管理后台数据失败:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'approve': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'reject': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <FileText className="w-4 h-4 text-amber-500" />;
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-spin w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full" />
        </div>
      </Layout>
    );
  }

  const recentHistory = (stats?.recentHistory || []).slice(0, 5);

  return (
    <Layout>
      <div className="container mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-gray-900 mb-2">管理后台</h1>
          <p className="text-gray-500">欢迎回来，管理员</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div
            onClick={() => navigate('/admin/verifications')}
            className="card p-5 cursor-pointer hover:-translate-y-0.5 transition-all border-l-4 border-l-red-500"
          >
            <p className="text-sm text-gray-500 mb-1">待核验律师</p>
            <p className="text-3xl font-bold text-red-600">{stats?.pendingVerifications || 0}</p>
            <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
              <Eye className="w-3 h-3" />
              点击前往审核
            </p>
          </div>
          <div className="card p-5 border-l-4 border-l-green-500">
            <p className="text-sm text-gray-500 mb-1">已认证律师</p>
            <p className="text-3xl font-bold text-green-600">{stats?.verifiedLawyers || 0}</p>
          </div>
          <div className="card p-5 border-l-4 border-l-gray-400">
            <p className="text-sm text-gray-500 mb-1">已驳回律师</p>
            <p className="text-3xl font-bold text-gray-600">{stats?.rejectedLawyers || 0}</p>
          </div>
          <div className="card p-5 border-l-4 border-l-blue-500">
            <p className="text-sm text-gray-500 mb-1">律师总数</p>
            <p className="text-3xl font-bold text-blue-600">{stats?.totalLawyers || 0}</p>
          </div>
        </div>

        {recentHistory.length > 0 && (
          <div className="card p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg text-gray-900 flex items-center gap-2">
                <History className="w-5 h-5 text-primary-600" />
                最近审核动态
              </h2>
              <button
                onClick={() => navigate('/admin/verifications')}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                查看全部
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {recentHistory.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-primary-50 transition-colors"
                >
                  {getActionIcon(record.action)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{ACTION_LABELS[record.action] || record.action}</span>
                      {record.rejectionReason && (
                        <span className="text-red-500 ml-2">原因：{record.rejectionReason}</span>
                      )}
                    </p>
                    {record.handledByName && (
                      <p className="text-xs text-gray-400 mt-0.5">处理人：{record.handledByName}</p>
                    )}
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">{formatDateTime(record.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {pendingLawyers.length > 0 && (
          <div className="card p-6 mb-6 border-red-200 bg-red-50/30">
            <h2 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              待核验律师 ({pendingLawyers.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingLawyers.map(({ user, profile }) => (
                <div
                  key={user.id}
                  className="p-4 bg-white rounded-xl border border-red-100 hover:border-red-300 transition-colors"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                      {user.avatar ? (
                        <img src={user.avatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <User className="w-5 h-5 text-primary-600" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{user.name}</p>
                      <p className="text-xs text-gray-500">{profile.firm}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {profile.practiceAreas.map((area) => (
                      <span
                        key={area}
                        className="text-xs px-2 py-0.5 bg-primary-50 text-primary-700 rounded-full"
                      >
                        {PRACTICE_AREA_LABELS[area] || area}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => navigate('/admin/verifications')}
                    className="w-full py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
                  >
                    去审核
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card p-6">
          <h2 className="font-semibold text-lg text-gray-900 mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary-600" />
            快捷操作
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/admin/verifications')}
              className="p-6 rounded-xl bg-gray-50 hover:bg-primary-50 border border-gray-100 hover:border-primary-200 transition-all text-left group"
            >
              <div className="w-12 h-12 rounded-xl bg-red-100 group-hover:bg-red-200 flex items-center justify-center mb-4 transition-colors">
                <Shield className="w-6 h-6 text-red-600" />
              </div>
              <p className="font-medium text-gray-900 mb-1">核验管理</p>
              <p className="text-xs text-gray-500">审核律师执业证</p>
            </button>
            <button
              onClick={() => navigate('/')}
              className="p-6 rounded-xl bg-gray-50 hover:bg-primary-50 border border-gray-100 hover:border-primary-200 transition-all text-left group"
            >
              <div className="w-12 h-12 rounded-xl bg-green-100 group-hover:bg-green-200 flex items-center justify-center mb-4 transition-colors">
                <Eye className="w-6 h-6 text-green-600" />
              </div>
              <p className="font-medium text-gray-900 mb-1">浏览首页</p>
              <p className="text-xs text-gray-500">返回平台首页</p>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function LawyerDashboard() {
  const navigate = useNavigate();
  const { user, profile, fetchMe } = useAuthStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resubmitting, setResubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const lawyerProfile = profile && 'verificationStatus' in profile ? (profile as LawyerProfile) : null;

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appointmentsData, casesData] = await Promise.all([
        appointmentApi.list(),
        caseApi.list(),
      ]);
      setAppointments(appointmentsData);
      setCases(casesData);
    } catch (error) {
      console.error('获取数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalFee = cases.reduce((sum, c) => sum + (c.totalFee || 0), 0);
  const recentAppointments = appointments.slice(0, 5);
  const recentCases = cases.slice(0, 5);

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const formatCurrency = (amount: number) => `¥${amount.toLocaleString()}`;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  const reminders: ReminderItem[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sevenDaysLater = new Date(today);
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);

  cases.forEach((c) => {
    (c.nodes || []).forEach((node) => {
      if (node.completed || !node.date) return;
      const nodeDate = new Date(node.date);
      nodeDate.setHours(0, 0, 0, 0);
      if (nodeDate < today) {
        reminders.push({ caseId: c.id, caseTitle: c.title, nodeId: node.id, nodeTitle: node.title, date: node.date, type: 'overdue' });
      } else if (nodeDate <= sevenDaysLater) {
        reminders.push({ caseId: c.id, caseTitle: c.title, nodeId: node.id, nodeTitle: node.title, date: node.date, type: 'upcoming' });
      }
    });
  });

  reminders.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'overdue' ? -1 : 1;
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });

  const handleResubmit = async (file: File) => {
    setUploading(true);
    try {
      const uploaded = await uploadApi.file(file);
      setResubmitting(true);
      await lawyerApi.verify(uploaded.url);
      await lawyerApi.updateProfile({ verificationStatus: 'pending', rejectionReason: '' });
      await fetchMe();
      setShowUploadModal(false);
    } catch (error) {
      console.error('重新提交失败:', error);
    } finally {
      setUploading(false);
      setResubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-spin w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-gray-900 mb-2">律师工作台</h1>
          <p className="text-gray-500">欢迎回来，{user?.name} 律师</p>
        </div>

        {lawyerProfile && (
          <div className="card p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">执业证核验状态</h3>
                    <StatusBadge type="verification" status={lawyerProfile.verificationStatus} />
                  </div>
                  {lawyerProfile.verificationStatus === 'pending' && (
                    <p className="text-sm text-amber-700">
                      您的律师执业证正在平台核验中，通过前暂不会在公开律师列表中显示
                    </p>
                  )}
                  {lawyerProfile.verificationStatus === 'rejected' && (
                    <div>
                      <p className="text-sm text-red-600 mb-2">
                        驳回原因：{lawyerProfile.rejectionReason || '未填写'}
                      </p>
                      <button
                        onClick={() => setShowUploadModal(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary-600 text-white hover:bg-primary-700 transition-colors"
                      >
                        <Upload className="w-4 h-4" />
                        重新提交执业证
                      </button>
                    </div>
                  )}
                  {lawyerProfile.verificationStatus === 'verified' && (
                    <p className="text-sm text-green-700">您的律师执业证已通过平台核验</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {reminders.length > 0 && (
          <div className="card p-6 mb-6">
            <h2 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary-600" />
              提醒中心
            </h2>
            <div className="space-y-3">
              {reminders.map((r) => (
                <div
                  key={r.nodeId}
                  onClick={() => navigate(`/case/${r.caseId}`)}
                  className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-primary-50 cursor-pointer transition-colors"
                >
                  {r.type === 'overdue' ? (
                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  ) : (
                    <Clock className="w-5 h-5 text-amber-500 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{r.caseTitle}</span>
                      <span className="text-gray-400 mx-1">·</span>
                      <span>{r.nodeTitle}</span>
                    </p>
                  </div>
                  <span className={cn(
                    'text-xs font-medium flex-shrink-0',
                    r.type === 'overdue' ? 'text-red-600' : 'text-amber-600'
                  )}>
                    {formatDate(r.date)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {reminders.length === 0 && (
          <div className="card p-6 mb-6">
            <h2 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-primary-600" />
              提醒中心
            </h2>
            <p className="text-sm text-gray-400 text-center py-4">暂无待办提醒</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">预约总数</p>
                <p className="text-3xl font-bold text-gray-900">{appointments.length}</p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center">
                <Calendar className="w-7 h-7 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                待确认 {appointments.filter(a => a.status === 'pending').length} 个
              </p>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">案件总数</p>
                <p className="text-3xl font-bold text-gray-900">{cases.length}</p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-purple-50 flex items-center justify-center">
                <Briefcase className="w-7 h-7 text-purple-600" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                跟进中 {cases.filter(c => c.status === 'in_progress').length} 个
              </p>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">收款总额</p>
                <p className="text-3xl font-bold text-gray-900">{formatCurrency(totalFee)}</p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-green-50 flex items-center justify-center">
                <DollarSign className="w-7 h-7 text-green-600" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                已收齐 {cases.filter(c => c.paymentStatus === 'paid').length} 个案件
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-600" />
                <h2 className="font-semibold text-lg text-gray-900">最近预约</h2>
              </div>
              <button
                onClick={() => navigate('/appointments')}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                查看全部
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            {recentAppointments.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">暂无预约</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    onClick={() => navigate(`/appointments/${appointment.id}`)}
                    className="p-4 rounded-lg bg-gray-50 hover:bg-primary-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <span className="font-medium text-gray-900">{appointment.clientName || '当事人'}</span>
                      </div>
                      <StatusBadge type="appointment" status={appointment.status} />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{formatDateTime(appointment.appointmentTime)}</span>
                      </div>
                      <span>{appointment.isFree ? '免费' : formatCurrency(appointment.fee)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-primary-600" />
                <h2 className="font-semibold text-lg text-gray-900">最近案件</h2>
              </div>
              <button
                onClick={() => navigate('/cases')}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                查看全部
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            {recentCases.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">暂无案件</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentCases.map((caseItem) => (
                  <div
                    key={caseItem.id}
                    onClick={() => navigate(`/cases/${caseItem.id}`)}
                    className="p-4 rounded-lg bg-gray-50 hover:bg-primary-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900 truncate flex-1 mr-2">{caseItem.title}</span>
                      <StatusBadge type="case" status={caseItem.status} />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{caseItem.clientName || '当事人'}</span>
                      <StatusBadge type="payment" status={caseItem.paymentStatus} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-lg text-gray-900 mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary-600" />
            快捷操作
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/appointments')}
              className="p-6 rounded-xl bg-gray-50 hover:bg-primary-50 border border-gray-100 hover:border-primary-200 transition-all text-left group"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-100 group-hover:bg-blue-200 flex items-center justify-center mb-4 transition-colors">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <p className="font-medium text-gray-900 mb-1">预约管理</p>
              <p className="text-xs text-gray-500">查看和处理预约</p>
            </button>
            <button
              onClick={() => navigate('/cases')}
              className="p-6 rounded-xl bg-gray-50 hover:bg-primary-50 border border-gray-100 hover:border-primary-200 transition-all text-left group"
            >
              <div className="w-12 h-12 rounded-xl bg-purple-100 group-hover:bg-purple-200 flex items-center justify-center mb-4 transition-colors">
                <Briefcase className="w-6 h-6 text-purple-600" />
              </div>
              <p className="font-medium text-gray-900 mb-1">案件管理</p>
              <p className="text-xs text-gray-500">查看和跟进案件</p>
            </button>
            <button
              onClick={() => navigate('/')}
              className="p-6 rounded-xl bg-gray-50 hover:bg-primary-50 border border-gray-100 hover:border-primary-200 transition-all text-left group"
            >
              <div className="w-12 h-12 rounded-xl bg-green-100 group-hover:bg-green-200 flex items-center justify-center mb-4 transition-colors">
                <User className="w-6 h-6 text-green-600" />
              </div>
              <p className="font-medium text-gray-900 mb-1">浏览首页</p>
              <p className="text-xs text-gray-500">返回平台首页</p>
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="p-6 rounded-xl bg-gray-50 hover:bg-primary-50 border border-gray-100 hover:border-primary-200 transition-all text-left group"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-100 group-hover:bg-amber-200 flex items-center justify-center mb-4 transition-colors">
                <FileText className="w-6 h-6 text-amber-600" />
              </div>
              <p className="font-medium text-gray-900 mb-1">个人资料</p>
              <p className="text-xs text-gray-500">编辑个人信息</p>
            </button>
          </div>
        </div>
      </div>

      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                  <Upload className="w-5 h-5 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900">重新提交执业证</h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="p-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleResubmit(file);
                }}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || resubmitting}
                className={cn(
                  'w-full py-12 rounded-xl border-2 border-dashed transition-colors flex flex-col items-center gap-3',
                  uploading || resubmitting
                    ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
                    : 'border-primary-200 bg-primary-50/50 hover:border-primary-400 hover:bg-primary-50 cursor-pointer'
                )}
              >
                <Upload className="w-8 h-8 text-primary-400" />
                <p className="text-sm text-gray-600">
                  {uploading ? '上传中...' : resubmitting ? '提交中...' : '点击上传执业证照片'}
                </p>
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

function ClientDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [appointmentsData, casesData] = await Promise.all([
          appointmentApi.list(),
          caseApi.list(),
        ]);
        setAppointments(appointmentsData);
        setCases(casesData);
      } catch (error) {
        console.error('获取数据失败:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-spin w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-gray-900 mb-2">个人中心</h1>
          <p className="text-gray-500">欢迎回来，{user?.name}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            onClick={() => navigate('/appointments')}
            className="card p-8 cursor-pointer hover:-translate-y-1 transition-all duration-300"
          >
            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mb-6">
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="font-semibold text-xl text-gray-900 mb-2">我的预约</h2>
            <p className="text-gray-500 mb-4">查看和管理您的律师预约</p>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold text-gray-900">{appointments.length}</span>
              <span className="text-primary-600 flex items-center gap-1 font-medium">
                进入
                <ChevronRight className="w-5 h-5" />
              </span>
            </div>
          </div>
          <div
            onClick={() => navigate('/cases')}
            className="card p-8 cursor-pointer hover:-translate-y-1 transition-all duration-300"
          >
            <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center mb-6">
              <Briefcase className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="font-semibold text-xl text-gray-900 mb-2">我的案件</h2>
            <p className="text-gray-500 mb-4">查看和跟进您的法律案件</p>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold text-gray-900">{cases.length}</span>
              <span className="text-primary-600 flex items-center gap-1 font-medium">
                进入
                <ChevronRight className="w-5 h-5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default function Dashboard() {
  const { user } = useAuthStore();

  if (user?.role === 'admin') return <AdminDashboard />;
  if (user?.role === 'lawyer') return <LawyerDashboard />;
  return <ClientDashboard />;
}
