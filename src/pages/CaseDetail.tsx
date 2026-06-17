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
} from '../../shared/types';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

type TabType = 'timeline' | 'materials' | 'payments';

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatDateTime(dateStr: string) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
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
    setShowPaymentForm(false);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !paymentAmount) return;

    try {
      const data = await caseApi.addPayment(id, {
        amount: Number(paymentAmount),
        paidAt: paymentDate || undefined,
        remark: paymentRemark || undefined,
      });
      setCaseData(data);
      resetPaymentForm();
      showToast('success', '收款记录已添加');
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
    })),
    ...caseData.consultationRecords.map((r) => ({
      id: r.id,
      type: 'record' as const,
      date: r.createdAt,
      title: '咨询记录',
      description: r.content,
      completed: true,
      raw: r,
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
                      {timelineItems.map((item) => (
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
                                  item.completed
                                    ? 'bg-green-500 border-green-500 text-white'
                                    : 'bg-white border-gray-300 hover:border-primary-400',
                                  isLawyer && 'cursor-pointer'
                                )}
                              >
                                {item.completed ? (
                                  <Check className="w-4 h-4" />
                                ) : (
                                  <Circle className="w-3 h-3 text-gray-300" />
                                )}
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
                                  item.completed ? 'text-gray-900' : 'text-gray-500'
                                )}
                              >
                                {item.title}
                              </span>
                              <span className="text-xs text-gray-400">
                                {formatDate(item.date)}
                              </span>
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
                                  item.completed ? 'text-gray-600' : 'text-gray-400'
                                )}
                              >
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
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
                        onClick={() => setShowPaymentForm(true)}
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
                      {caseData.paymentRecords.map((record) => (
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
                              {record.remark && (
                                <p className="text-sm text-gray-500">{record.remark}</p>
                              )}
                            </div>
                          </div>
                          <span className="text-sm text-gray-400">
                            {record.paidAt || formatDate(record.paidAt || '')}
                          </span>
                        </div>
                      ))}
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
