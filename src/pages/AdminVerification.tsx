import { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  CheckCircle,
  XCircle,
  Eye,
  AlertCircle,
  Clock,
  User,
  ChevronDown,
  ChevronUp,
  History,
  FileCheck,
  X,
  FileText,
} from 'lucide-react';
import { adminApi, lawyerApi } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import StatusBadge from '@/components/StatusBadge';
import Layout from '@/components/Layout';
import type { User as UserType, LawyerProfile, VerificationHistoryRecord } from '../../shared/types';
import { PRACTICE_AREA_LABELS } from '../../shared/types';
import { cn } from '@/lib/utils';

interface PendingItem {
  user: UserType;
  profile: LawyerProfile;
}

interface HistoryItemWithUser extends VerificationHistoryRecord {
  lawyerName?: string;
  lawyerAvatar?: string;
}

export default function AdminVerification() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [pendingList, setPendingList] = useState<PendingItem[]>([]);
  const [historyList, setHistoryList] = useState<HistoryItemWithUser[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [lawyerHistoryMap, setLawyerHistoryMap] = useState<Record<string, VerificationHistoryRecord[]>>({});
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<{ userId: string; userName: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [imageModal, setImageModal] = useState<{ url: string; name: string } | null>(null);

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  const getActionInfo = (action: VerificationHistoryRecord['action']) => {
    switch (action) {
      case 'submit':
        return { label: '提交核验', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: FileText };
      case 'approve':
        return { label: '审核通过', color: 'bg-green-50 text-green-700 border-green-200', icon: CheckCircle };
      case 'reject':
        return { label: '审核驳回', color: 'bg-red-50 text-red-700 border-red-200', icon: XCircle };
      default:
        return { label: '未知操作', color: 'bg-gray-50 text-gray-600 border-gray-200', icon: Clock };
    }
  };

  const stats = useMemo(() => {
    const pendingCount = pendingList.length;
    const approvedCount = historyList.filter((h) => h.action === 'approve').length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = historyList.filter((h) => {
      const actionDate = new Date(h.timestamp);
      actionDate.setHours(0, 0, 0, 0);
      return actionDate.getTime() === today.getTime();
    }).length;

    return { pendingCount, approvedCount, todayCount };
  }, [pendingList, historyList]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [pending, history] = await Promise.all([
        adminApi.pendingVerifications(),
        adminApi.getVerificationHistory(),
      ]);

      setPendingList(pending);

      const userIds = [...new Set(history.map((h) => h.lawyerUserId))];
      const userMap: Record<string, UserType> = {};

      await Promise.all(
        userIds.map(async (id) => {
          try {
            const data = await lawyerApi.get(id);
            userMap[id] = data.user;
          } catch {
            // ignore
          }
        })
      );

      const historyWithUsers = history.map((h) => ({
        ...h,
        lawyerName: userMap[h.lawyerUserId]?.name,
        lawyerAvatar: userMap[h.lawyerUserId]?.avatar,
      }));
      setHistoryList(historyWithUsers);
    } catch (error) {
      console.error('获取数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchLawyerHistory = async (lawyerUserId: string) => {
    if (lawyerHistoryMap[lawyerUserId]) return;
    try {
      const history = await adminApi.getLawyerVerificationHistory(lawyerUserId);
      setLawyerHistoryMap((prev) => ({ ...prev, [lawyerUserId]: history }));
    } catch (error) {
      console.error('获取律师历史记录失败:', error);
    }
  };

  const handleExpand = (lawyerUserId: string) => {
    if (expandedId === lawyerUserId) {
      setExpandedId(null);
    } else {
      setExpandedId(lawyerUserId);
      fetchLawyerHistory(lawyerUserId);
    }
  };

  const handleApprove = async (userId: string) => {
    setProcessingId(userId);
    try {
      await adminApi.verifyLawyer(userId, 'approve');
      await fetchAllData();
      setExpandedId(null);
    } catch (error) {
      console.error('审核通过失败:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectModal) return;
    setProcessingId(rejectModal.userId);
    try {
      await adminApi.verifyLawyer(rejectModal.userId, 'reject', rejectReason || undefined);
      await fetchAllData();
      setExpandedId(null);
    } catch (error) {
      console.error('审核驳回失败:', error);
    } finally {
      setProcessingId(null);
      setRejectModal(null);
      setRejectReason('');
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
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-gray-900">律师核验管理</h1>
            <p className="text-gray-500 mt-1">审核律师执业证信息，管理核验记录</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">待核验数量</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pendingCount}</p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-red-50 flex items-center justify-center relative">
                <Clock className="w-7 h-7 text-red-600" />
                {stats.pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-gradient-to-r from-red-500 to-red-600 rounded-full shadow">
                    {stats.pendingCount}
                  </span>
                )}
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">等待审核的律师申请</p>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">已通过数量</p>
                <p className="text-3xl font-bold text-gray-900">{stats.approvedCount}</p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-green-50 flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-green-600" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">审核通过的律师总数</p>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">今日审核</p>
                <p className="text-3xl font-bold text-gray-900">{stats.todayCount}</p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center">
                <FileCheck className="w-7 h-7 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">今日处理的审核数量</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex gap-2 p-1 bg-gray-100 rounded-xl w-fit">
            <button
              onClick={() => setActiveTab('pending')}
              className={cn(
                'px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                activeTab === 'pending'
                  ? 'bg-white text-primary-700 shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                待核验
                {stats.pendingCount > 0 && (
                  <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
                    {stats.pendingCount}
                  </span>
                )}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={cn(
                'px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                activeTab === 'history'
                  ? 'bg-white text-primary-700 shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              <span className="flex items-center gap-2">
                <History className="w-4 h-4" />
                审核历史
              </span>
            </button>
          </div>
        </div>

        {activeTab === 'pending' ? (
          pendingList.length === 0 ? (
            <div className="card p-16 text-center">
              <CheckCircle className="w-16 h-16 text-green-300 mx-auto mb-4" />
              <p className="text-lg text-gray-500">暂无待核验律师</p>
              <p className="text-sm text-gray-400 mt-2">所有律师执业证均已审核完成</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingList.map(({ user: lawyer, profile }) => (
                <div key={lawyer.id} className="card overflow-hidden">
                  <div
                    className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => handleExpand(lawyer.id)}
                  >
                    <div className="flex flex-col md:flex-row md:items-start gap-6">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                          {lawyer.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg text-gray-900">{lawyer.name}</h3>
                            <StatusBadge type="verification" status="pending" />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <span className="text-gray-400">手机号：</span>
                              <span>{lawyer.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <span className="text-gray-400">律所：</span>
                              <span>{profile.firm}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <span className="text-gray-400">执业方向：</span>
                              <span>{profile.practiceAreas.map((a) => PRACTICE_AREA_LABELS[a]).join('、')}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <span className="text-gray-400">执业年限：</span>
                              <span>{profile.yearsOfExperience} 年</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 md:flex-col md:items-stretch flex-shrink-0">
                        <div className="flex items-center gap-3 md:w-full">
                          {profile.licenseImage && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setImageModal({ url: profile.licenseImage, name: `${lawyer.name} 的执业证` });
                              }}
                              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-primary-200 text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                              查看执业证
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApprove(lawyer.id);
                            }}
                            disabled={processingId === lawyer.id}
                            className={cn(
                              'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all shadow-md',
                              processingId === lawyer.id
                                ? 'bg-gray-400 cursor-not-allowed text-white'
                                : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 hover:shadow-lg active:scale-[0.99]'
                            )}
                          >
                            <CheckCircle className="w-4 h-4" />
                            通过
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setRejectModal({ userId: lawyer.id, userName: lawyer.name });
                            }}
                            disabled={processingId === lawyer.id}
                            className={cn(
                              'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all shadow-md',
                              processingId === lawyer.id
                                ? 'bg-gray-400 cursor-not-allowed text-white'
                                : 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 hover:shadow-lg active:scale-[0.99]'
                            )}
                          >
                            <XCircle className="w-4 h-4" />
                            驳回
                          </button>
                        </div>
                        <div className="md:w-full flex justify-center md:justify-end">
                          {expandedId === lawyer.id ? (
                            <ChevronUp className="w-5 h-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {expandedId === lawyer.id && (
                    <div className="border-t border-gray-100 bg-gray-50 p-6">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <History className="w-5 h-5 text-primary-600" />
                        历史核验记录
                      </h4>
                      {lawyerHistoryMap[lawyer.id]?.length ? (
                        <div className="relative pl-8">
                          <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-gray-200" />
                          {lawyerHistoryMap[lawyer.id].map((record, index) => {
                            const actionInfo = getActionInfo(record.action);
                            const ActionIcon = actionInfo.icon;
                            return (
                              <div key={record.id} className="relative mb-6 last:mb-0">
                                <div className="absolute -left-6 w-4 h-4 rounded-full border-2 border-white shadow-md bg-white flex items-center justify-center">
                                  <div className={cn('w-3 h-3 rounded-full',
                                    record.action === 'submit' ? 'bg-blue-500' :
                                    record.action === 'approve' ? 'bg-green-500' : 'bg-red-500'
                                  )} />
                                </div>
                                <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                                  <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                                        record.action === 'submit' ? 'bg-blue-50' :
                                        record.action === 'approve' ? 'bg-green-50' : 'bg-red-50'
                                      )}>
                                        <ActionIcon className={cn('w-4 h-4',
                                          record.action === 'submit' ? 'text-blue-600' :
                                          record.action === 'approve' ? 'text-green-600' : 'text-red-600'
                                        )} />
                                      </div>
                                      <div>
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className={cn('badge border', actionInfo.color)}>
                                            {actionInfo.label}
                                          </span>
                                          <span className="text-xs text-gray-400">
                                            {formatDateTime(record.timestamp)}
                                          </span>
                                        </div>
                                        {record.handledByName && (
                                          <p className="text-sm text-gray-600">
                                            处理人：<span className="text-gray-900">{record.handledByName}</span>
                                          </p>
                                        )}
                                        {record.rejectionReason && (
                                          <p className="text-sm text-red-600 mt-1">
                                            驳回原因：{record.rejectionReason}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    {record.licenseImage && (
                                      <button
                                        onClick={() => setImageModal({ url: record.licenseImage, name: '执业证照片' })}
                                        className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
                                      >
                                        <Eye className="w-3 h-3" />
                                        查看证件
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-400">
                          <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                          <p className="text-sm">暂无历史核验记录</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-3">
            {historyList.length === 0 ? (
              <div className="card p-16 text-center">
                <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-lg text-gray-500">暂无审核历史记录</p>
              </div>
            ) : (
              historyList.map((record) => {
                const actionInfo = getActionInfo(record.action);
                const ActionIcon = actionInfo.icon;
                return (
                  <div key={record.id} className="card p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {record.lawyerName?.charAt(0) || <User className="w-6 h-6" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-gray-900">{record.lawyerName || '未知律师'}</h4>
                          <span className={cn('badge border', actionInfo.color)}>
                            <ActionIcon className="w-3 h-3 mr-1" />
                            {actionInfo.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                          {record.handledByName && (
                            <span>
                              处理人：<span className="text-gray-900">{record.handledByName}</span>
                            </span>
                          )}
                          <span className="text-gray-400">{formatDateTime(record.timestamp)}</span>
                        </div>
                        {record.rejectionReason && (
                          <div className="mt-2 p-3 bg-red-50 rounded-lg border border-red-100">
                            <p className="text-sm text-red-700">
                              <span className="font-medium">驳回原因：</span>
                              {record.rejectionReason}
                            </p>
                          </div>
                        )}
                      </div>
                      {record.licenseImage && (
                        <button
                          onClick={() => setImageModal({ url: record.licenseImage, name: `${record.lawyerName || '律师'} 的执业证` })}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-primary-200 text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors flex-shrink-0"
                        >
                          <Eye className="w-4 h-4" />
                          查看证件
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {rejectModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">驳回核验</h3>
                    <p className="text-sm text-gray-500">驳回 {rejectModal.userName} 的执业证核验</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  驳回原因
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={4}
                  placeholder="请输入驳回原因，将通知律师..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none transition-all resize-none text-sm"
                />
              </div>
              <div className="p-6 bg-gray-50 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setRejectModal(null);
                    setRejectReason('');
                  }}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleReject}
                  disabled={!rejectReason.trim()}
                  className={cn(
                    'px-5 py-2.5 rounded-xl text-sm font-medium transition-all shadow-md',
                    rejectReason.trim()
                      ? 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 hover:shadow-lg'
                      : 'bg-gray-300 cursor-not-allowed text-white'
                  )}
                >
                  确认驳回
                </button>
              </div>
            </div>
          </div>
        )}

        {imageModal && (
          <div
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setImageModal(null)}
          >
            <div className="relative max-w-4xl max-h-[90vh]">
              <button
                onClick={() => setImageModal(null)}
                className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="bg-white rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="font-medium text-gray-900">{imageModal.name}</h3>
                </div>
                <img
                  src={imageModal.url}
                  alt={imageModal.name}
                  className="max-w-full max-h-[calc(90vh-100px)] object-contain"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
