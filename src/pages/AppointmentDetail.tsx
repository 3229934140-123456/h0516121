import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  DollarSign,
  FileText,
  Paperclip,
  CheckCircle,
  XCircle,
  Briefcase,
  AlertCircle,
  Upload,
  Link as LinkIcon,
} from 'lucide-react';
import { appointmentApi, caseApi } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import StatusBadge from '@/components/StatusBadge';
import Layout from '@/components/Layout';
import type { Appointment, AppointmentStatus, CaseFile, LegalCase } from '../../shared/types';
import { cn } from '@/lib/utils';

export default function AppointmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [creatingCase, setCreatingCase] = useState(false);

  const isLawyer = user?.role === 'lawyer';

  const fetchAppointment = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [appointmentData, casesData] = await Promise.all([
        appointmentApi.get(id),
        caseApi.list(),
      ]);
      setAppointment(appointmentData);
      setCases(casesData);
    } catch (error) {
      console.error('获取预约详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  const relatedCase = cases.find((c) => c.appointmentId === id) || null;

  const handleUpdateStatus = async (status: AppointmentStatus) => {
    if (!appointment) return;
    setUpdating(true);
    try {
      const updated = await appointmentApi.update(appointment.id, { status });
      setAppointment(updated);
    } catch (error) {
      console.error('更新预约状态失败:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleCreateCase = async () => {
    if (!appointment) return;
    setCreatingCase(true);
    try {
      const customTitle = `${appointment.clientName || '当事人'}的案件`;
      const newCase = await caseApi.createFromAppointment(appointment.id, customTitle);
      navigate(`/case/${newCase.id}`);
    } catch (error) {
      console.error('创建案件失败:', error);
    } finally {
      setCreatingCase(false);
    }
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString()}`;
  };

  const canConfirm = appointment && isLawyer && appointment.status === 'pending';
  const canCancel =
    appointment &&
    (appointment.status === 'pending' || appointment.status === 'confirmed');
  const canCreateCase =
    appointment &&
    isLawyer &&
    appointment.lawyerId === user?.id &&
    !relatedCase &&
    (appointment.status === 'confirmed' || appointment.status === 'completed');

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-spin w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full" />
        </div>
      </Layout>
    );
  }

  if (!appointment) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">预约不存在</p>
            <button onClick={() => navigate('/appointments')} className="btn-primary">
              返回预约列表
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-6 py-10">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          返回
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="font-serif text-2xl font-bold text-gray-900 mb-2">
                    预约详情
                  </h1>
                  <p className="text-sm text-gray-500">
                    预约编号：{appointment.id}
                  </p>
                </div>
                <StatusBadge type="appointment" status={appointment.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                    <User className="w-4 h-4" />
                    律师信息
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-lg font-bold">
                      {(appointment.lawyerName || '律').charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {appointment.lawyerName || '律师'}
                      </p>
                      <p className="text-sm text-gray-500">律师</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                    <User className="w-4 h-4" />
                    当事人信息
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white text-lg font-bold">
                      {(appointment.clientName || '当').charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {appointment.clientName || '当事人'}
                      </p>
                      <p className="text-sm text-gray-500">当事人</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Calendar className="w-4 h-4" />
                    预约时间
                  </div>
                  <p className="font-medium text-gray-900">
                    {formatDateTime(appointment.appointmentTime)}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Clock className="w-4 h-4" />
                    咨询时长
                  </div>
                  <p className="font-medium text-gray-900">{appointment.duration} 分钟</p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 md:col-span-2">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <DollarSign className="w-4 h-4" />
                    费用信息
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {appointment.isFree ? '免费咨询' : formatCurrency(appointment.fee)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {appointment.isFree ? '首次免费咨询' : '付费咨询'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-600" />
                案情简述
              </h2>
              {appointment.caseSummary ? (
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {appointment.caseSummary}
                </p>
              ) : (
                <p className="text-gray-400">暂无案情描述</p>
              )}
            </div>

            {appointment.materials && appointment.materials.length > 0 && (
              <div className="card p-6">
                <h2 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
                  <Paperclip className="w-5 h-5 text-primary-600" />
                  上传材料
                </h2>
                <div className="space-y-2">
                  {appointment.materials.map((material: CaseFile) => (
                    <a
                      key={material.id}
                      href={material.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-primary-50 transition-colors"
                    >
                      <FileText className="w-5 h-5 text-primary-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {material.name}
                        </p>
                        <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                          <Upload className="w-3 h-3" />
                          <span>上传时间：{formatDate(material.uploadedAt)}</span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="card p-6 sticky top-8">
              <h2 className="font-semibold text-lg text-gray-900 mb-4">操作</h2>
              <div className="space-y-3">
                {canConfirm && (
                  <button
                    onClick={() => handleUpdateStatus('confirmed')}
                    disabled={updating}
                    className={cn(
                      'w-full py-3 rounded-xl font-medium transition-all shadow-md',
                      updating
                        ? 'bg-gray-400 cursor-not-allowed text-white'
                        : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 hover:shadow-lg active:scale-[0.99]'
                    )}
                  >
                    <CheckCircle className="w-5 h-5 inline-block mr-2" />
                    {updating ? '处理中...' : '确认预约'}
                  </button>
                )}

                {canCancel && (
                  <button
                    onClick={() => handleUpdateStatus('cancelled')}
                    disabled={updating}
                    className={cn(
                      'w-full py-3 rounded-xl font-medium transition-all shadow-md',
                      updating
                        ? 'bg-gray-400 cursor-not-allowed text-white'
                        : 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 hover:shadow-lg active:scale-[0.99]'
                    )}
                  >
                    <XCircle className="w-5 h-5 inline-block mr-2" />
                    {updating ? '处理中...' : '取消预约'}
                  </button>
                )}

                {appointment.status === 'confirmed' && isLawyer && (
                  <button
                    onClick={() => handleUpdateStatus('completed')}
                    disabled={updating}
                    className={cn(
                      'w-full py-3 rounded-xl font-medium transition-all shadow-md',
                      updating
                        ? 'bg-gray-400 cursor-not-allowed text-white'
                        : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 hover:shadow-lg active:scale-[0.99]'
                    )}
                  >
                    <CheckCircle className="w-5 h-5 inline-block mr-2" />
                    {updating ? '处理中...' : '标记完成'}
                  </button>
                )}

                {relatedCase && (
                  <button
                    onClick={() => navigate(`/case/${relatedCase.id}`)}
                    className="w-full py-3 rounded-xl font-medium transition-all shadow-md bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700 hover:shadow-lg active:scale-[0.99]"
                  >
                    <LinkIcon className="w-5 h-5 inline-block mr-2" />
                    查看关联案件
                  </button>
                )}

                {canCreateCase && (
                  <button
                    onClick={handleCreateCase}
                    disabled={creatingCase}
                    className={cn(
                      'w-full py-3 rounded-xl font-medium transition-all shadow-md',
                      creatingCase
                        ? 'bg-gray-400 cursor-not-allowed text-white'
                        : 'bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:from-primary-700 hover:to-primary-800 hover:shadow-lg active:scale-[0.99]'
                    )}
                  >
                    <Briefcase className="w-5 h-5 inline-block mr-2" />
                    {creatingCase ? '创建中...' : '转为案件'}
                  </button>
                )}

                {!canConfirm && !canCancel && !canCreateCase && !relatedCase && appointment.status !== 'confirmed' && (
                  <p className="text-center text-sm text-gray-500 py-4">
                    当前状态暂无可执行操作
                  </p>
                )}

                {appointment.status === 'confirmed' && !isLawyer && (
                  <p className="text-center text-sm text-gray-500 py-4">
                    等待律师完成咨询
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
