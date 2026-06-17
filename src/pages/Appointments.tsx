import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  User,
  DollarSign,
  ChevronRight,
  CheckCircle,
  XCircle,
  Eye,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { appointmentApi } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import StatusBadge from '@/components/StatusBadge';
import Layout from '@/components/Layout';
import type { Appointment, AppointmentStatus } from '../../shared/types';
import { APPOINTMENT_STATUS_LABELS } from '../../shared/types';
import { cn } from '@/lib/utils';

type FilterStatus = 'all' | AppointmentStatus;

const FILTER_TABS: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: APPOINTMENT_STATUS_LABELS.pending },
  { value: 'confirmed', label: APPOINTMENT_STATUS_LABELS.confirmed },
  { value: 'completed', label: APPOINTMENT_STATUS_LABELS.completed },
  { value: 'cancelled', label: APPOINTMENT_STATUS_LABELS.cancelled },
];

export default function Appointments() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const isLawyer = user?.role === 'lawyer';

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const data = await appointmentApi.list();
      setAppointments(data);
    } catch (error) {
      console.error('获取预约列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    if (filterStatus === 'all') {
      setFilteredAppointments(appointments);
    } else {
      setFilteredAppointments(appointments.filter((a) => a.status === filterStatus));
    }
  }, [filterStatus, appointments]);

  const handleUpdateStatus = async (id: string, status: AppointmentStatus) => {
    setUpdatingId(id);
    try {
      await appointmentApi.update(id, { status });
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
    } catch (error) {
      console.error('更新预约状态失败:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString()}`;
  };

  const canConfirm = (appointment: Appointment) =>
    isLawyer && appointment.status === 'pending';

  const canCancel = (appointment: Appointment) =>
    appointment.status === 'pending' || appointment.status === 'confirmed';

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
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            返回
          </button>
          <h1 className="font-serif text-3xl font-bold text-gray-900 mb-2">预约管理</h1>
          <p className="text-gray-500">查看和管理所有预约记录</p>
        </div>

        <div className="card p-2 mb-6 inline-flex flex-wrap gap-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilterStatus(tab.value)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                filterStatus === tab.value
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              {tab.label}
              <span className="ml-1.5 text-xs opacity-75">
                ({tab.value === 'all'
                  ? appointments.length
                  : appointments.filter((a) => a.status === tab.value).length})
              </span>
            </button>
          ))}
        </div>

        {filteredAppointments.length === 0 ? (
          <div className="card p-16 text-center">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无符合条件的预约记录</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="card p-6 hover:shadow-card-hover transition-shadow"
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                        {(isLawyer
                          ? appointment.clientName
                          : appointment.lawyerName || '用'
                        ).charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg text-gray-900">
                            {isLawyer
                              ? appointment.clientName || '当事人'
                              : appointment.lawyerName || '律师'}
                          </h3>
                          <StatusBadge type="appointment" status={appointment.status} />
                        </div>
                        <p className="text-sm text-gray-500">
                          {isLawyer ? '当事人' : '律师'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>{formatDateTime(appointment.appointmentTime)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span>{appointment.duration} 分钟</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <span>
                          {appointment.isFree ? '免费咨询' : formatCurrency(appointment.fee)}
                        </span>
                      </div>
                    </div>

                    {appointment.caseSummary && (
                      <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                        {appointment.caseSummary}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:flex-shrink-0">
                    <button
                      onClick={() => navigate(`/appointments/${appointment.id}`)}
                      className="btn-secondary !py-2 !px-4"
                    >
                      <Eye className="w-4 h-4" />
                      查看详情
                    </button>
                    {canConfirm(appointment) && (
                      <button
                        onClick={() => handleUpdateStatus(appointment.id, 'confirmed')}
                        disabled={updatingId === appointment.id}
                        className={cn(
                          '!py-2 !px-4 inline-flex items-center justify-center gap-2 rounded-lg text-white font-medium text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all duration-200',
                          updatingId === appointment.id
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                        )}
                      >
                        <CheckCircle className="w-4 h-4" />
                        {updatingId === appointment.id ? '处理中...' : '确认预约'}
                      </button>
                    )}
                    {canCancel(appointment) && (
                      <button
                        onClick={() => handleUpdateStatus(appointment.id, 'cancelled')}
                        disabled={updatingId === appointment.id}
                        className={cn(
                          '!py-2 !px-4 inline-flex items-center justify-center gap-2 rounded-lg text-white font-medium text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all duration-200',
                          updatingId === appointment.id
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
                        )}
                      >
                        <XCircle className="w-4 h-4" />
                        {updatingId === appointment.id ? '处理中...' : '取消预约'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
