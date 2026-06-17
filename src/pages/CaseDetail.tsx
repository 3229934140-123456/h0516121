import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Calendar,
  Clock,
  DollarSign,
  FileText,
  Upload,
  X,
  Plus,
  Check,
  Pencil,
  CheckCircle,
  AlertCircle,
  Circle,
  Download,
  Trash2,
  MessageSquare,
  Briefcase,
  AlertTriangle,
  CalendarDays,
} from 'lucide-react';
import { caseApi, uploadApi } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import {
  CASE_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from '../../shared/types';
import type {
  LegalCase,
  CaseNode,
  PaymentRecord,
  CaseFile,
  PaymentStatus,
  FeePhase,
} from '../../shared/types';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

type TabType = 'timeline' | 'materials' | 'payments';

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

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatDateTime(dateStr: string) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function getTodayDateStr() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

export default function CaseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isLawyer = user?.role === 'lawyer';

  const [caseData, setCaseData] = useState<LegalCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('timeline');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [showNodeForm, setShowNodeForm] = useState(false);
  const [editingNode, setEditingNode] = useState<CaseNode | null>(null);
  const [nodeTitle, setNodeTitle] = useState('');
  const [nodeDate, setNodeDate] = useState('');
  const [nodeDescription, setNodeDescription] = useState('');

  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [paymentRemark, setPaymentRemark] = useState('');
  const [paymentPhaseId, setPaymentPhaseId] = useState<string>('');

  const [showPhaseForm, setShowPhaseForm] = useState(false);
  const [editingPhase, setEditingPhase] = useState<FeePhase | null>(null);
  const [phaseName, setPhaseName] = useState('');
  const [phaseAmount, setPhaseAmount] = useState('');
  const [phaseDeadline, setPhaseDeadline] = useState('');
  const [phaseRemark, setPhaseRemark] = useState('');

  const [editingFee, setEditingFee] = useState(false);
  const [totalFee, setTotalFee] = useState('');
  const [editingPaymentStatus, setEditingPaymentStatus] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('unpaid');

  const [uploading, setUploading] = useState(false);

  const [recordContent, setRecordContent] = useState('');
  const [submittingRecord, setSubmittingRecord] = useState(false);

  const [accepting, setAccepting] = useState(false);

  const fetchCase = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await caseApi.get(id);
      setCaseData(data);
      setTotalFee(String(data.totalFee));
      setPaymentStatus(data.paymentStatus);
    } catch (error) {
      console.error('获取案件详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCase();
  }, [id]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const resetNodeForm = () => {
    setNodeTitle('');
    setNodeDate('');
    setNodeDescription('');
    setEditingNode(null);
    setShowNodeForm(false);
  };

  const handleOpenNodeForm = (node?: CaseNode) => {
    if (node) {
      setEditingNode(node);
      setNodeTitle(node.title);
      setNodeDate(node.date || '');
      setNodeDescription(node.description || '');
    } else {
      resetNodeForm();
    }
    setShowNodeForm(true);
  };

  const handleSubmitNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !nodeTitle.trim()) return;

    try {
      let data: LegalCase;
      if (editingNode) {
        data = await caseApi.updateNode(id, editingNode.id, {
          title: nodeTitle,
          date: nodeDate || undefined,
          description: nodeDescription || undefined,
        });
      } else {
        data = await caseApi.addNode(id, {
          title: nodeTitle,
          date: nodeDate || undefined,
          description: nodeDescription || undefined,
        });
      }
      setCaseData(data);
      resetNodeForm();
      showToast('success', editingNode ? '节点已更新' : '节点已添加');
    } catch (error: any) {
      showToast('error', error.message || '操作失败');
    }
  };

  const handleToggleNodeComplete = async (nodeId: string, completed: boolean) => {
    if (!id) return;
    try {
      const data = await caseApi.updateNode(id, nodeId, { completed: !completed });
      setCaseData(data);
    } catch (error: any) {
      showToast('error', error.message || '操作失败');
    }
  };

  const resetPaymentForm = () => {
    setPaymentAmount('');
    setPaymentDate('');
    setPaymentRemark('');
    setPaymentPhaseId('');
    setShowPaymentForm(false);
  };

  const handleOpenPaymentForm = (phaseId?: string) => {
    setPaymentAmount('');
    setPaymentDate(getTodayDateStr());
    setPaymentRemark('');
    setPaymentPhaseId(phaseId || '');
    setShowPaymentForm(true);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !paymentAmount) return;

    const amount = Number(paymentAmount);
    if (amount <= 0 || isNaN(amount)) {
      showToast('error', '收款金额必须大于0');
      return;
    }

    if (paymentPhaseId && caseData) {
      const phase = caseData.feePhases.find((p) => p.id === paymentPhaseId);
      if (!phase) {
        showToast('error', '所选阶段不存在');
        return;
      }
      const phasePaid = caseData.paymentRecords
        .filter((r) => r.phaseId === paymentPhaseId)
        .reduce((s, r) => s + r.amount, 0);
      if (phasePaid + amount > phase.amount) {
        showToast('error', `收款金额超出阶段限额，该阶段待收 ¥${(phase.amount - phasePaid).toLocaleString()}`);
        return;
      }
    }

    try {
      const data = await caseApi.addPayment(id, {
        amount,
        paidAt: paymentDate || undefined,
        remark: paymentRemark || undefined,
        phaseId: paymentPhaseId || undefined,
      });
      setCaseData(data);
      resetPaymentForm();
      showToast('success', '收款记录已添加');
    } catch (error: any) {
      showToast('error', error.message || '操作失败');
    }
  };

  const resetPhaseForm = () => {
    setPhaseName('');
    setPhaseAmount('');
    setPhaseDeadline('');
    setPhaseRemark('');
    setEditingPhase(null);
    setShowPhaseForm(false);
  };

  const handleOpenPhaseForm = (phase?: FeePhase) => {
    if (phase) {
      setEditingPhase(phase);
      setPhaseName(phase.name);
      setPhaseAmount(String(phase.amount));
      setPhaseDeadline(phase.deadline || '');
      setPhaseRemark(phase.remark || '');
    } else {
      resetPhaseForm();
    }
    setShowPhaseForm(true);
  };

  const handleSubmitPhase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !phaseName.trim() || !phaseAmount) return;

    try {
      let data: LegalCase;
      if (editingPhase) {
        data = await caseApi.updatePhase(id, editingPhase.id, {
          name: phaseName,
          amount: Number(phaseAmount),
          deadline: phaseDeadline || undefined,
          remark: phaseRemark || undefined,
        });
      } else {
        data = await caseApi.addPhase(id, {
          name: phaseName,
          amount: Number(phaseAmount),
          deadline: phaseDeadline || undefined,
          remark: phaseRemark || undefined,
        });
      }
      setCaseData(data);
      resetPhaseForm();
      showToast('success', editingPhase ? '阶段已更新' : '阶段已添加');
    } catch (error: any) {
      showToast('error', error.message || '操作失败');
    }
  };

  const handleDeletePhase = async (phaseId: string) => {
    if (!id) return;
    if (!confirm('确定要删除此收费阶段吗？')) return;
    try {
      const data = await caseApi.deletePhase(id, phaseId);
      setCaseData(data);
      showToast('success', '阶段已删除');
    } catch (error: any) {
      showToast('error', error.message || '操作失败');
    }
  };

  const handleSaveTotalFee = async () => {
    if (!id) return;
    try {
      const data = await caseApi.updatePayment(id, { totalFee: Number(totalFee) });
      setCaseData(data);
      setEditingFee(false);
      showToast('success', '代理费已更新');
    } catch (error: any) {
      showToast('error', error.message || '操作失败');
    }
  };

  const handleSavePaymentStatus = async () => {
    if (!id) return;
    try {
      const data = await caseApi.updatePayment(id, { paymentStatus });
      setCaseData(data);
      setEditingPaymentStatus(false);
      showToast('success', '收款状态已更新');
    } catch (error: any) {
      showToast('error', error.message || '操作失败');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !id) return;

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const result = await uploadApi.file(file);
        const newFile: CaseFile = {
          id: result.filename,
          name: result.name,
          url: result.url,
          uploadedAt: new Date().toISOString(),
        };
        const updatedMaterials = [...(caseData?.materials || []), newFile];
        const data = await caseApi.update(id, { materials: updatedMaterials });
        setCaseData(data);
      }
      showToast('success', '文件上传成功');
    } catch (error: any) {
      showToast('error', error.message || '文件上传失败');
    } finally {
      setUploading(false);
    }
    e.target.value = '';
  };

  const handleSubmitRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !recordContent.trim()) return;

    setSubmittingRecord(true);
    try {
      const data = await caseApi.addRecord(id, { content: recordContent });
      setCaseData(data);
      setRecordContent('');
      showToast('success', '咨询记录已添加');
    } catch (error: any) {
      showToast('error', error.message || '操作失败');
    } finally {
      setSubmittingRecord(false);
    }
  };

  const handleAcceptCase = async () => {
    if (!id) return;
    setAccepting(true);
    try {
      const data = await caseApi.accept(id);
      setCaseData(data);
      showToast('success', '案件已受理');
    } catch (error: any) {
      showToast('error', error.message || '操作失败');
    } finally {
      setAccepting(false);
    }
  };

  const getPhaseById = (phaseId: string) => {
    return caseData?.feePhases.find((p) => p.id === phaseId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full" />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">案件不存在</p>
          <button onClick={() => navigate('/cases')} className="btn-primary">
            返回案件列表
          </button>
        </div>
      </div>
    );
  }

  const totalPaid = caseData.paymentRecords.reduce((s, r) => s + r.amount, 0);

  const timelineItems = [
    ...caseData.nodes.map((n) => ({
      id: n.id,
      type: 'node' as const,
      date: n.date || n.createdAt,
      title: n.title,
      description: n.description,
      completed: n.completed,
      raw: n,
      urgency: getNodeUrgency(n),
    })),
    ...caseData.consultationRecords.map((r) => ({
      id: r.id,
      type: 'record' as const,
      date: r.createdAt,
      title: '咨询记录',
      description: r.content,
      completed: true,
      raw: r,
      urgency: 'completed' as NodeUrgency,
    })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="min-h-screen bg-gray-50">
      {message && (
        <div
          className={cn(
            'fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg flex items-start gap-3 max-w-sm',
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          )}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="bg-gradient-to-br from-primary-800 via-primary-700 to-primary-600 text-white py-6">
        <div className="container mx-auto px-6">
          <button
            onClick={() => navigate('/cases')}
            className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            返回案件列表
          </button>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="font-serif text-2xl md:text-3xl font-bold">
                  {caseData.title}
                </h1>
                <StatusBadge type="case" status={caseData.status} />
              </div>
              <p className="text-primary-100 text-sm">
                创建于 {formatDate(caseData.createdAt)} · 更新于 {formatDate(caseData.updatedAt)}
              </p>
            </div>
            {isLawyer && caseData.status === 'consulting' && (
              <button
                onClick={handleAcceptCase}
                disabled={accepting}
                className={cn(
                  'px-6 py-3 rounded-xl font-medium shadow-lg transition-all',
                  accepting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-gold-400 to-gold-500 text-white hover:from-gold-500 hover:to-gold-600 hover:shadow-xl active:scale-[0.99]'
                )}
              >
                {accepting ? '受理中...' : '受理案件'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <User className="w-4 h-4 text-primary-200" />
                <span className="text-sm text-primary-200">当事人</span>
              </div>
              <p className="font-medium text-lg">{caseData.clientName || '未填写'}</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Briefcase className="w-4 h-4 text-primary-200" />
                <span className="text-sm text-primary-200">代理律师</span>
              </div>
              <p className="font-medium text-lg">{caseData.lawyerName || '未填写'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="card mb-6">
          <div className="flex border-b border-gray-100">
            {[
              { key: 'timeline', label: '时间线', icon: Clock },
              { key: 'materials', label: '材料归档', icon: FileText },
              { key: 'payments', label: '收款管理', icon: DollarSign },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabType)}
                className={cn(
                  'flex items-center gap-2 px-6 py-4 font-medium text-sm border-b-2 transition-all -mb-px',
                  activeTab === tab.key
                    ? 'border-primary-600 text-primary-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'timeline' && (
              <div>
                {isLawyer && (
                  <div className="mb-6">
                    {showNodeForm ? (
                      <div className="bg-primary-50 rounded-xl p-5 border border-primary-100">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900">
                            {editingNode ? '编辑节点' : '添加节点'}
                          </h3>
                          <button
                            onClick={resetNodeForm}
                            className="p-1 hover:bg-white rounded transition-colors"
                          >
                            <X className="w-5 h-5 text-gray-400" />
                          </button>
                        </div>
                        <form onSubmit={handleSubmitNode} className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              节点标题 *
                            </label>
                            <input
                              type="text"
                              value={nodeTitle}
                              onChange={(e) => setNodeTitle(e.target.value)}
                              placeholder="如：提交立案材料"
                              className="input-field"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              日期
                            </label>
                            <input
                              type="date"
                              value={nodeDate}
                              onChange={(e) => setNodeDate(e.target.value)}
                              className="input-field"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              描述
                            </label>
                            <textarea
                              value={nodeDescription}
                              onChange={(e) => setNodeDescription(e.target.value)}
                              placeholder="节点的详细说明..."
                              rows={3}
                              className="input-field resize-none"
                            />
                          </div>
                          <div className="flex gap-3">
                            <button type="submit" className="btn-primary">
                              {editingNode ? '保存修改' : '添加节点'}
                            </button>
                            <button
                              type="button"
                              onClick={resetNodeForm}
                              className="btn-secondary"
                            >
                              取消
                            </button>
                          </div>
                        </form>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleOpenNodeForm()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 border-dashed border-gray-300 text-gray-600 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        添加关键节点
                      </button>
                    )}
                  </div>
                )}

                {timelineItems.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">暂无时间线记录</p>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-gray-200" />
                    <div className="space-y-6">
                      {timelineItems.map((item) => {
                        const urgency = item.urgency;
                        const isExpired = urgency === 'expired';
                        const isUrgent = urgency === 'urgent';

                        const getNodeButtonClass = () => {
                          if (item.completed) {
                            return 'bg-green-500 border-green-500 text-white';
                          }
                          if (isExpired) {
                            return 'bg-white border-red-500 hover:border-red-600';
                          }
                          if (isUrgent) {
                            return 'bg-white border-amber-500 hover:border-amber-600';
                          }
                          return 'bg-white border-gray-300 hover:border-primary-400';
                        };

                        const getNodeIcon = () => {
                          if (item.completed) {
                            return <Check className="w-4 h-4" />;
                          }
                          if (isExpired) {
                            return <CalendarDays className="w-3.5 h-3.5 text-red-500" />;
                          }
                          if (isUrgent) {
                            return <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />;
                          }
                          return <Circle className="w-3 h-3 text-gray-300" />;
                        };

                        const getTitleClass = () => {
                          if (item.completed) {
                            return 'text-gray-900';
                          }
                          if (isExpired) {
                            return 'text-red-700';
                          }
                          if (isUrgent) {
                            return 'text-amber-700';
                          }
                          return 'text-gray-500';
                        };

                        const getDescriptionClass = () => {
                          if (item.completed) {
                            return 'text-gray-600';
                          }
                          if (isExpired) {
                            return 'text-red-600';
                          }
                          if (isUrgent) {
                            return 'text-amber-600';
                          }
                          return 'text-gray-400';
                        };

                        const getDateClass = () => {
                          if (isExpired) {
                            return 'text-red-500 font-medium';
                          }
                          if (isUrgent) {
                            return 'text-amber-600 font-medium';
                          }
                          return 'text-gray-400';
                        };

                        return (
                          <div key={item.id} className="relative flex gap-4">
                            <div className="relative z-10">
                              {item.type === 'node' ? (
                                <button
                                  onClick={() =>
                                    isLawyer &&
                                    item.type === 'node' &&
                                    handleToggleNodeComplete(
                                      item.raw.id,
                                      item.completed
                                    )
                                  }
                                  className={cn(
                                    'w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all',
                                    getNodeButtonClass(),
                                    isLawyer && 'cursor-pointer'
                                  )}
                                >
                                  {getNodeIcon()}
                                </button>
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center border-2 border-blue-500 text-white">
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 pb-2">
                              <div className="flex flex-wrap items-center gap-3 mb-1">
                                <span
                                  className={cn(
                                    'font-medium',
                                    getTitleClass()
                                  )}
                                >
                                  {item.title}
                                </span>
                                <span className={cn('text-xs', getDateClass())}>
                                  {formatDate(item.date)}
                                </span>
                                {item.type === 'node' && isExpired && !item.completed && (
                                  <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full font-medium">
                                    已过期
                                  </span>
                                )}
                                {item.type === 'node' && isUrgent && !item.completed && (
                                  <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-medium">
                                    临近
                                  </span>
                                )}
                                {item.type === 'node' && isLawyer && (
                                  <button
                                    onClick={() =>
                                      handleOpenNodeForm(item.raw as CaseNode)
                                    }
                                    className="p-1 hover:bg-gray-100 rounded transition-colors"
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-gray-400" />
                                  </button>
                                )}
                              </div>
                              {item.description && (
                                <p
                                  className={cn(
                                    'text-sm leading-relaxed',
                                    getDescriptionClass()
                                  )}
                                >
                                  {item.description}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'materials' && (
              <div>
                {isLawyer && (
                  <div className="mb-6">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50/50 transition-all">
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">
                        {uploading ? '上传中...' : '点击或拖拽文件到此处上传'}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        支持 PDF、Word、图片等格式
                      </p>
                      <input
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                {caseData.materials.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">暂无材料文件</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {caseData.materials.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                            <FileText className="w-5 h-5 text-primary-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {file.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              上传于 {formatDate(file.uploadedAt)}
                            </p>
                          </div>
                        </div>
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 hover:bg-white rounded-lg transition-colors"
                        >
                          <Download className="w-5 h-5 text-gray-500" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-5 bg-gradient-to-br from-primary-50 to-gold-50 rounded-xl border border-primary-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">代理费总额</span>
                      {isLawyer && (
                        <button
                          onClick={() => setEditingFee(!editingFee)}
                          className="p-1 hover:bg-white rounded transition-colors"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </button>
                      )}
                    </div>
                    {editingFee ? (
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={totalFee}
                          onChange={(e) => setTotalFee(e.target.value)}
                          className="input-field flex-1"
                          placeholder="输入金额"
                        />
                        <button
                          onClick={handleSaveTotalFee}
                          className="btn-primary px-4"
                        >
                          保存
                        </button>
                      </div>
                    ) : (
                      <p className="text-3xl font-bold text-primary-700">
                        ¥{caseData.totalFee.toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="p-5 bg-white rounded-xl border border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">收款状态</span>
                      {isLawyer && (
                        <button
                          onClick={() => setEditingPaymentStatus(!editingPaymentStatus)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                        >
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </button>
                      )}
                    </div>
                    {editingPaymentStatus ? (
                      <div className="flex gap-2 items-center">
                        <select
                          value={paymentStatus}
                          onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                          className="input-field flex-1"
                        >
                          <option value="unpaid">{PAYMENT_STATUS_LABELS.unpaid}</option>
                          <option value="partial">{PAYMENT_STATUS_LABELS.partial}</option>
                          <option value="paid">{PAYMENT_STATUS_LABELS.paid}</option>
                        </select>
                        <button
                          onClick={handleSavePaymentStatus}
                          className="btn-primary px-4"
                        >
                          保存
                        </button>
                      </div>
                    ) : (
                      <StatusBadge
                        type="payment"
                        status={caseData.paymentStatus}
                        className="!text-base !px-3 !py-1.5"
                      />
                    )}
                  </div>
                </div>

                <div className="p-5 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-sm text-gray-500">已收款</span>
                      <p className="text-2xl font-bold text-green-600">
                        ¥{totalPaid.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-gray-500">待收款</span>
                      <p className="text-2xl font-bold text-amber-600">
                        ¥{(caseData.totalFee - totalPaid).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  {caseData.totalFee > 0 && (
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(
                            (totalPaid / caseData.totalFee) * 100,
                            100
                          )}%`,
                        }}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">
                      收费阶段 ({caseData.feePhases.length})
                    </h3>
                    {isLawyer && !showPhaseForm && (
                      <button
                        onClick={() => handleOpenPhaseForm()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-primary-600 text-white hover:bg-primary-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        添加收费阶段
                      </button>
                    )}
                  </div>

                  {isLawyer && showPhaseForm && (
                    <div className="bg-primary-50 rounded-xl p-5 border border-primary-100 mb-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900">
                          {editingPhase ? '编辑收费阶段' : '添加收费阶段'}
                        </h3>
                        <button
                          onClick={resetPhaseForm}
                          className="p-1 hover:bg-white rounded transition-colors"
                        >
                          <X className="w-5 h-5 text-gray-400" />
                        </button>
                      </div>
                      <form onSubmit={handleSubmitPhase} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              阶段名称 *
                            </label>
                            <input
                              type="text"
                              value={phaseName}
                              onChange={(e) => setPhaseName(e.target.value)}
                              placeholder="如：首期律师费"
                              className="input-field"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              金额 (元) *
                            </label>
                            <input
                              type="number"
                              value={phaseAmount}
                              onChange={(e) => setPhaseAmount(e.target.value)}
                              placeholder="输入金额"
                              className="input-field"
                              required
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              截止日期
                            </label>
                            <input
                              type="date"
                              value={phaseDeadline}
                              onChange={(e) => setPhaseDeadline(e.target.value)}
                              className="input-field"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              备注
                            </label>
                            <input
                              type="text"
                              value={phaseRemark}
                              onChange={(e) => setPhaseRemark(e.target.value)}
                              placeholder="选填"
                              className="input-field"
                            />
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <button type="submit" className="btn-primary">
                            {editingPhase ? '保存修改' : '添加阶段'}
                          </button>
                          <button
                            type="button"
                            onClick={resetPhaseForm}
                            className="btn-secondary"
                          >
                            取消
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {caseData.feePhases.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                      <DollarSign className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">
                        {isLawyer ? '暂无收费阶段，点击上方按钮添加' : '暂无收费阶段'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {caseData.feePhases.map((phase) => {
                        const phasePaid = caseData.paymentRecords
                          .filter((r) => r.phaseId === phase.id)
                          .reduce((s, r) => s + r.amount, 0);
                        const phaseProgress = phase.amount > 0 ? Math.min((phasePaid / phase.amount) * 100, 100) : 0;
                        return (
                          <div
                            key={phase.id}
                            className="p-4 bg-white rounded-xl border border-gray-200 hover:border-gray-300 transition-colors"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <h4 className="font-semibold text-gray-900">{phase.name}</h4>
                                  <StatusBadge type="phase" status={phase.status} />
                                </div>
                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                  <span className="font-semibold text-primary-700">
                                    ¥{phase.amount.toLocaleString()}
                                  </span>
                                  {phase.deadline && (
                                    <span className="flex items-center gap-1">
                                      <Calendar className="w-3.5 h-3.5" />
                                      {formatDate(phase.deadline)}
                                    </span>
                                  )}
                                  {phase.status === 'paid' && phase.paidAt && (
                                    <span className="flex items-center gap-1 text-green-600">
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      支付于 {formatDate(phase.paidAt)}
                                    </span>
                                  )}
                                </div>
                                {phase.remark && (
                                  <p className="text-sm text-gray-500 mt-2">{phase.remark}</p>
                                )}
                              </div>
                              {isLawyer && (
                                <div className="flex items-center gap-1 flex-shrink-0">
                                  <button
                                    onClick={() => handleOpenPhaseForm(phase)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                    title="编辑"
                                  >
                                    <Pencil className="w-4 h-4 text-gray-400" />
                                  </button>
                                  <button
                                    onClick={() => handleDeletePhase(phase.id)}
                                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                                    title="删除"
                                  >
                                    <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                                  </button>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                              <span>已支付 ¥{phasePaid.toLocaleString()}</span>
                              <span>{phaseProgress.toFixed(0)}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={cn(
                                  'h-full rounded-full transition-all duration-500',
                                  phase.status === 'paid'
                                    ? 'bg-green-500'
                                    : phase.status === 'in_progress'
                                    ? 'bg-amber-500'
                                    : 'bg-gray-300'
                                )}
                                style={{ width: `${phaseProgress}%` }}
                              />
                            </div>
                            {isLawyer && (
                              <div className="mt-3 pt-3 border-t border-gray-100">
                                <button
                                  onClick={() => handleOpenPaymentForm(phase.id)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 transition-colors"
                                >
                                  <Plus className="w-4 h-4" />
                                  添加收款
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {isLawyer && (
                  <div>
                    {showPaymentForm ? (
                      <div className="bg-primary-50 rounded-xl p-5 border border-primary-100">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900">添加收款记录</h3>
                          <button
                            onClick={resetPaymentForm}
                            className="p-1 hover:bg-white rounded transition-colors"
                          >
                            <X className="w-5 h-5 text-gray-400" />
                          </button>
                        </div>
                        <form onSubmit={handleSubmitPayment} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                收款金额 (元) *
                              </label>
                              <input
                                type="number"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                placeholder="输入金额"
                                className="input-field"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                收款日期
                              </label>
                              <input
                                type="date"
                                value={paymentDate}
                                onChange={(e) => setPaymentDate(e.target.value)}
                                className="input-field"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              关联阶段
                            </label>
                            <select
                              value={paymentPhaseId}
                              onChange={(e) => setPaymentPhaseId(e.target.value)}
                              className="input-field"
                            >
                              <option value="">无对应阶段</option>
                              {caseData.feePhases.map((phase) => (
                                <option key={phase.id} value={phase.id}>
                                  {phase.name} - ¥{phase.amount.toLocaleString()}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              备注
                            </label>
                            <input
                              type="text"
                              value={paymentRemark}
                              onChange={(e) => setPaymentRemark(e.target.value)}
                              placeholder="如：首期律师费"
                              className="input-field"
                            />
                          </div>
                          <div className="flex gap-3">
                            <button type="submit" className="btn-primary">
                              添加记录
                            </button>
                            <button
                              type="button"
                              onClick={resetPaymentForm}
                              className="btn-secondary"
                            >
                              取消
                            </button>
                          </div>
                        </form>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleOpenPaymentForm()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 border-dashed border-gray-300 text-gray-600 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        添加收款记录
                      </button>
                    )}
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">
                    收款记录 ({caseData.paymentRecords.length})
                  </h3>
                  {caseData.paymentRecords.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-xl">
                      <DollarSign className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500">暂无收款记录</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {caseData.paymentRecords.map((record) => {
                        const phase = record.phaseId ? getPhaseById(record.phaseId) : null;
                        return (
                          <div
                            key={record.id}
                            className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                                <DollarSign className="w-5 h-5 text-green-600" />
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">
                                  ¥{record.amount.toLocaleString()}
                                </p>
                                {phase && (
                                  <p className="text-xs text-primary-600 font-medium">
                                    {phase.name}
                                  </p>
                                )}
                                {record.remark && (
                                  <p className="text-sm text-gray-500">{record.remark}</p>
                                )}
                              </div>
                            </div>
                            <span className="text-sm text-gray-400">
                              {record.paidAt ? formatDate(record.paidAt) : '-'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {isLawyer && (
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary-600" />
              添加咨询记录
            </h3>
            <form onSubmit={handleSubmitRecord}>
              <textarea
                value={recordContent}
                onChange={(e) => setRecordContent(e.target.value)}
                placeholder="记录本次咨询的内容、进展、下一步计划等..."
                rows={4}
                className="input-field resize-none mb-4"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  {recordContent.length}/500
                </span>
                <button
                  type="submit"
                  disabled={submittingRecord || !recordContent.trim()}
                  className={cn(
                    'btn-primary',
                    (submittingRecord || !recordContent.trim()) &&
                      'opacity-50 cursor-not-allowed'
                  )}
                >
                  {submittingRecord ? '提交中...' : '保存记录'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
