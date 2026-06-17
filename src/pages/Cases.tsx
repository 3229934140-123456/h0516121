import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  User,
  Clock,
  DollarSign,
  Filter,
  ChevronRight,
  CalendarDays,
  AlertTriangle,
} from 'lucide-react';
import { caseApi } from '@/lib/api';
import {
  CASE_STATUS_LABELS,
} from '../../shared/types';
import type { LegalCase, CaseNode, CaseStatus, PaymentStatus } from '../../shared/types';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

const STATUS_OPTIONS: Array<{ value: '' | CaseStatus; label: string }> = [
  { value: '', label: '全部状态' },
  { value: 'consulting', label: CASE_STATUS_LABELS.consulting },
  { value: 'accepted', label: CASE_STATUS_LABELS.accepted },
  { value: 'in_progress', label: CASE_STATUS_LABELS.in_progress },
  { value: 'closed', label: CASE_STATUS_LABELS.closed },
];

type NodeUrgency = 'expired' | 'urgent' | 'normal' | 'completed';

function getNodeUrgency(node: CaseNode): NodeUrgency {
  if (node.completed) {
    return 'completed';
  }
  if (!node.date) {
    return 'normal';
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const nodeDate = new Date(node.date);
  nodeDate.setHours(0, 0, 0, 0);

  const sevenDaysLater = new Date(today);
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
  sevenDaysLater.setHours(23, 59, 59, 999);

  if (nodeDate.getTime() < today.getTime()) {
    return 'expired';
  }
  if (nodeDate.getTime() >= today.getTime() && nodeDate.getTime() <= sevenDaysLater.getTime()) {
    return 'urgent';
  }
  return 'normal';
}

function getCaseUrgencyNodes(caseItem: LegalCase) {
  const expired: CaseNode[] = [];
  const urgent: CaseNode[] = [];

  for (const node of caseItem.nodes) {
    const urgency = getNodeUrgency(node);
    if (urgency === 'expired') {
      expired.push(node);
    } else if (urgency === 'urgent') {
      urgent.push(node);
    }
  }

  return { expired, urgent };
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export default function Cases() {
  const navigate = useNavigate();
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'' | CaseStatus>('');

  const fetchCases = async () => {
    setLoading(true);
    try {
      const data = await caseApi.list();
      setCases(data);
    } catch (error) {
      console.error('获取案件列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const filteredCases = statusFilter
    ? cases.filter((c) => c.status === statusFilter)
    : cases;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-primary-800 via-primary-700 to-primary-600 text-white py-10">
        <div className="container mx-auto px-6">
          <h1 className="font-serif text-3xl font-bold mb-2">我的案件</h1>
          <p className="text-primary-100">
            共 {filteredCases.length} 个案件
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-primary-600" />
            <h2 className="font-semibold text-gray-900">筛选</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value || 'all'}
                onClick={() => setStatusFilter(opt.value)}
                className={cn(
                  'px-4 py-2.5 rounded-lg font-medium text-sm transition-all border',
                  statusFilter === opt.value
                    ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4" />
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="card p-16 text-center">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">暂无案件</p>
            <p className="text-sm text-gray-400">
              {statusFilter ? '当前筛选条件下没有案件' : '您还没有任何案件记录'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCases.map((item, index) => {
              const { expired, urgent } = getCaseUrgencyNodes(item);
              const hasUrgency = expired.length > 0 || urgent.length > 0;

              return (
                <div
                  key={item.id}
                  className={cn(
                    'card p-6 cursor-pointer hover:-translate-y-1 transition-all duration-300 animate-fade-in-up flex flex-col',
                    `stagger-${Math.min(index + 1, 5)}`
                  )}
                  onClick={() => navigate(`/case/${item.id}`)}
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 flex-1">
                      {item.title}
                    </h3>
                    <StatusBadge type="case" status={item.status} />
                  </div>

                  <div className="space-y-3 mb-5">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="truncate">
                        {item.clientName || '当事人'} / {item.lawyerName || '律师'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <StatusBadge
                        type="payment"
                        status={item.paymentStatus as PaymentStatus}
                      />
                      <span className="text-gray-500">
                        总额 ¥{item.totalFee.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span>{formatDate(item.updatedAt)}</span>
                    </div>
                  </div>

                  {hasUrgency && (
                    <div className="space-y-2 mb-5">
                      {expired.length > 0 && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                          <CalendarDays className="w-4 h-4 flex-shrink-0" />
                          <span className="font-medium">
                            📅 {expired.length}个节点已过期
                          </span>
                        </div>
                      )}
                      {urgent.length > 0 && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                          <span className="font-medium">
                            ⏰ {urgent.length}个节点临近（7天内）
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-auto pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">
                        {item.nodes.filter((n) => n.completed).length} /{' '}
                        {item.nodes.length} 节点完成
                      </span>
                      <div className="flex items-center gap-1 text-primary-600 font-medium text-sm">
                        查看详情
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
