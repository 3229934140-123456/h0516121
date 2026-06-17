import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { appointmentApi, caseApi } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import StatusBadge from '@/components/StatusBadge';
import Layout from '@/components/Layout';
import type { Appointment, LegalCase, LawyerProfile } from '../../shared/types';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, profile } = useAuthStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [loading, setLoading] = useState(true);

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

  const isLawyer = user?.role === 'lawyer';

  const totalFee = cases.reduce((sum, c) => sum + (c.totalFee || 0), 0);

  const recentAppointments = appointments.slice(0, 5);
  const recentCases = cases.slice(0, 5);

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString()}`;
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
          <h1 className="font-serif text-3xl font-bold text-gray-900 mb-2">
            {isLawyer ? '律师工作台' : '个人中心'}
          </h1>
          <p className="text-gray-500">
            欢迎回来，{user?.name}
            {isLawyer && ' 律师'}
          </p>
        </div>

        {isLawyer ? (
          <>
            {profile && 'verificationStatus' in profile && (
              <div className="card p-6 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900">执业证核验状态</h3>
                        <StatusBadge type="verification" status={(profile as LawyerProfile).verificationStatus} />
                      </div>
                      {(profile as LawyerProfile).verificationStatus === 'pending' && (
                        <p className="text-sm text-amber-700">
                          您的律师执业证正在平台核验中，通过前暂不会在公开律师列表中显示
                        </p>
                      )}
                      {(profile as LawyerProfile).verificationStatus === 'rejected' && (
                        <p className="text-sm text-red-600">
                          您的律师执业证核验未通过，请重新上传清晰的证件照片
                        </p>
                      )}
                      {(profile as LawyerProfile).verificationStatus === 'verified' && (
                        <p className="text-sm text-green-700">
                          您的律师执业证已通过平台核验
                        </p>
                      )}
                    </div>
                  </div>
                </div>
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
                            <span className="font-medium text-gray-900">
                              {appointment.clientName || '当事人'}
                            </span>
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
                          <span className="font-medium text-gray-900 truncate flex-1 mr-2">
                            {caseItem.title}
                          </span>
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
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              onClick={() => navigate('/appointments')}
              className="card p-8 cursor-pointer hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mb-6">
                <Calendar className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="font-semibold text-xl text-gray-900 mb-2">我的预约</h2>
              <p className="text-gray-500 mb-4">
                查看和管理您的律师预约
              </p>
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
              <p className="text-gray-500 mb-4">
                查看和跟进您的法律案件
              </p>
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold text-gray-900">{cases.length}</span>
                <span className="text-primary-600 flex items-center gap-1 font-medium">
                  进入
                  <ChevronRight className="w-5 h-5" />
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
