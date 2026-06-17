import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Briefcase,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  History,
  User,
} from 'lucide-react';
import { caseApi } from '@/lib/api';
import {
  CASE_STATUS_LABELS,
  APPOINTMENT_STATUS_LABELS,
} from '../../shared/types';
import type { Appointment, LegalCase } from '../../shared/types';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

type TimelineItem = {
  id: string;
  type: 'appointment' | 'case';
  date: string;
  title: string;
  subtitle: string;
  status: string;
  raw: Appointment | LegalCase;
};

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatDateTime(dateStr: string) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export default function ClientHistory() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await caseApi.history();
      setAppointments(data.appointments);
      setCases(data.cases);
    } catch (error) {
      console.error('获取咨询历史失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const timelineItems: TimelineItem[] = [
    ...appointments.map((a) => ({
      id: a.id,
      type: 'appointment' as const,
      date: a.createdAt,
      title: a.caseSummary || '预约咨询',
      subtitle: `律师：${a.lawyerName || '未分配'}`,
      status: a.status,
      raw: a,
    })),
    ...cases.map((c) => ({
      id: c.id,
      type: 'case' as const,
      date: c.createdAt,
      title: c.title,
      subtitle: `律师：${c.lawyerName || '未分配'}`,
      status: c.status,
      raw: c,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleItemClick = (item: TimelineItem) => {
    if (item.type === 'case') {
      navigate(`/case/${item.id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-primary-800 via-primary-700 to-primary-600 text-white py-10">
        <div className="container mx-auto px-6">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            返回首页
          </button>
          <div className="flex items-center gap-3 mb-2">
            <History className="w-8 h-8" />
            <h1 className="font-serif text-3xl font-bold">我的咨询历史</h1>
          </div>
          <p className="text-primary-100">
            共 {timelineItems.length} 条记录（{appointments.length} 条预约，{cases.length} 个案件）
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {timelineItems.length === 0 ? (
          <div className="card p-16 text-center">
            <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">暂无咨询历史</p>
            <p className="text-sm text-gray-400 mb-6">您还没有任何预约或案件记录</p>
            <button onClick={() => navigate('/')} className="btn-primary">
              去预约律师
            </button>
          </div>
        ) : (
          <div className="card p-6">
            <div className="relative">
              <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gray-200" />
              <div className="space-y-6">
                {timelineItems.map((item) => {
                  const isCase = item.type === 'case';
                  const raw = item.raw;
                  return (
                    <div
                      key={`${item.type}-${item.id}`}
                      className={cn(
                        'relative flex gap-4',
                        isCase && 'cursor-pointer group'
                      )}
                      onClick={() => handleItemClick(item)}
                    >
                      <div className="relative z-10">
                        {isCase ? (
                          <div className="w-8 h-8 rounded-full bg-primary-100 border-2 border-primary-500 flex items-center justify-center">
                            <Briefcase className="w-4 h-4 text-primary-600" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-blue-500 flex items-center justify-center">
                            <Calendar className="w-4 h-4 text-blue-600" />
                          </div>
                        )}
                      </div>
                      <div
                        className={cn(
                          'flex-1 pb-2 p-4 rounded-xl border border-gray-100 transition-all',
                          isCase
                            ? 'hover:border-primary-200 hover:bg-primary-50/30 hover:shadow-sm'
                            : 'bg-gray-50'
                        )}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className={cn(
                                  'text-xs font-medium px-2 py-0.5 rounded-full',
                                  isCase
                                    ? 'bg-primary-100 text-primary-700'
                                    : 'bg-blue-100 text-blue-700'
                                )}
                              >
                                {isCase ? '案件' : '预约'}
                              </span>
                              <StatusBadge
                                type={isCase ? 'case' : 'appointment'}
                                status={item.status as any}
                              />
                            </div>
                            <h3 className="font-semibold text-gray-900 line-clamp-1">
                              {item.title}
                            </h3>
                          </div>
                          {isCase && (
                            <div className="flex items-center gap-1 text-primary-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                              查看详情
                              <ChevronRight className="w-4 h-4" />
                            </div>
                          )}
                        </div>

                        <p className="text-sm text-gray-600 mb-3">{item.subtitle}</p>

                        {isCase ? (
                          <div className="space-y-1 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5" />
                              <span>创建于 {formatDate(item.date)}</span>
                            </div>
                            {(raw as LegalCase).description && (
                              <p className="text-gray-500 line-clamp-2 pl-5.5">
                                {(raw as LegalCase).description}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-1 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>
                                预约时间：{formatDateTime((raw as Appointment).appointmentTime)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5" />
                              <span>
                                时长：{(raw as Appointment).duration} 分钟
                                {(raw as Appointment).isFree ? ' · 免费' : ` · ¥${(raw as Appointment).fee}`}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
