import { useState, useEffect } from 'react';
import { Shield, CheckCircle, XCircle, Eye, AlertCircle } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import StatusBadge from '@/components/StatusBadge';
import Layout from '@/components/Layout';
import type { User, LawyerProfile } from '../../shared/types';
import { PRACTICE_AREA_LABELS } from '../../shared/types';
import { cn } from '@/lib/utils';

interface PendingItem {
  user: User;
  profile: LawyerProfile;
}

export default function AdminVerification() {
  const { user } = useAuthStore();
  const [pendingList, setPendingList] = useState<PendingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<{ userId: string; userName: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchPending = async () => {
    setLoading(true);
    try {
      const data = await adminApi.pendingVerifications();
      setPendingList(data);
    } catch (error) {
      console.error('获取待核验列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (userId: string) => {
    setProcessingId(userId);
    try {
      await adminApi.verifyLawyer(userId, 'approve');
      setPendingList((prev) => prev.filter((item) => item.user.id !== userId));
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
      setPendingList((prev) => prev.filter((item) => item.user.id !== rejectModal.userId));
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
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-3xl font-bold text-gray-900">律师核验管理</h1>
              {pendingList.length > 0 && (
                <span className="inline-flex items-center justify-center px-3 py-1 text-sm font-bold text-white bg-gradient-to-r from-red-500 to-red-600 rounded-full shadow">
                  {pendingList.length}
                </span>
              )}
            </div>
            <p className="text-gray-500 mt-1">审核律师执业证信息</p>
          </div>
        </div>

        {pendingList.length === 0 ? (
          <div className="card p-16 text-center">
            <CheckCircle className="w-16 h-16 text-green-300 mx-auto mb-4" />
            <p className="text-lg text-gray-500">暂无待核验律师</p>
            <p className="text-sm text-gray-400 mt-2">所有律师执业证均已审核完成</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingList.map(({ user: lawyer, profile }) => (
              <div key={lawyer.id} className="card p-6">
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
                    {profile.licenseImage && (
                      <button
                        onClick={() => window.open(profile.licenseImage, '_blank')}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-primary-200 text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        查看执业证
                      </button>
                    )}
                    <button
                      onClick={() => handleApprove(lawyer.id)}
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
                      onClick={() => setRejectModal({ userId: lawyer.id, userName: lawyer.name })}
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
                </div>
              </div>
            ))}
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
      </div>
    </Layout>
  );
}
