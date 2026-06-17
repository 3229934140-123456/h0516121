import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Clock,
  Star,
  MapPin,
  Briefcase,
  User,
  Calendar,
  Upload,
  X,
  CheckCircle,
  AlertCircle,
  FileText,
  CreditCard,
  Gift,
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { lawyerApi, appointmentApi, uploadApi } from '@/lib/api';
import { PRACTICE_AREA_LABELS, FEE_TYPE_LABELS } from '../../shared/types';
import type { User as UserType, LawyerProfile, CaseFile } from '../../shared/types';
import { cn } from '@/lib/utils';

const TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];

export default function LawyerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lawyer, setLawyer] = useState<{ user: UserType; profile: LawyerProfile } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [isFree, setIsFree] = useState(true);
  const [caseSummary, setCaseSummary] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<CaseFile[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchLawyer = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await lawyerApi.get(id);
      setLawyer(data);
    } catch (error) {
      console.error('获取律师详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLawyer();
  }, [id]);

  const getDateOptions = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        value: date.toISOString().split('T')[0],
        label: `${date.getMonth() + 1}月${date.getDate()}日`,
        weekday: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()],
      });
    }
    return dates;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      try {
        const result = await uploadApi.file(file);
        const caseFile: CaseFile = {
          id: uuidv4(),
          name: result.name || file.name,
          url: result.url,
          uploadedAt: new Date().toISOString(),
        };
        setUploadedFiles((prev) => [...prev, caseFile]);
      } catch (error) {
        console.error('文件上传失败:', error);
      }
    }
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lawyer || !selectedDate || !selectedTime) {
      setMessage({ type: 'error', text: '请选择预约日期和时间' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const appointmentTime = new Date(`${selectedDate}T${selectedTime}:00`).toISOString();
      await appointmentApi.create({
        lawyerId: lawyer.user.id,
        appointmentTime,
        duration: 60,
        isFree,
        fee: isFree ? 0 : lawyer.profile.feeAmount,
        caseSummary,
        materials: uploadedFiles,
      });
      setMessage({ type: 'success', text: '预约提交成功！律师将尽快确认。' });
      setSelectedDate('');
      setSelectedTime('');
      setCaseSummary('');
      setUploadedFiles([]);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || '预约提交失败，请重试' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full" />
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">律师不存在</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            返回首页
          </button>
        </div>
      </div>
    );
  }

  const feeDisplay = isFree ? '免费咨询' : `¥${lawyer.profile.feeAmount}${lawyer.profile.feeType === 'hourly' ? '/小时' : ''}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-primary-800 via-primary-700 to-primary-600 text-white py-6">
        <div className="container mx-auto px-6">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            返回律师列表
          </button>
        </div>
      </div>

      <div className="container mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <div className="card p-8 sticky top-8">
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  {lawyer.user.avatar ? (
                    <img
                      src={lawyer.user.avatar}
                      alt={lawyer.user.name}
                      className="w-32 h-32 rounded-full object-cover border-4 border-primary-50 shadow-lg"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                      {lawyer.user.name.charAt(0)}
                    </div>
                  )}
                  {lawyer.profile.verified && (
                    <div className="absolute -bottom-1 -right-1 w-10 h-10 bg-gold-500 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>
                <h1 className="font-serif text-2xl font-bold text-gray-900 mt-4">
                  {lawyer.user.name}
                </h1>
                <p className="text-gray-600 mt-1">{lawyer.profile.firm}</p>
                {lawyer.profile.verified && (
                  <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-gold-50 text-gold-700 rounded-full text-sm font-medium">
                    <CheckCircle className="w-4 h-4" />
                    已认证律师
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 py-6 border-y border-gray-100">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-2xl font-bold text-primary-700">
                    <Star className="w-5 h-5 text-gold-500 fill-gold-500" />
                    {lawyer.profile.rating.toFixed(1)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">综合评分</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-2xl font-bold text-primary-700">
                    <Clock className="w-5 h-5" />
                    {lawyer.profile.yearsOfExperience}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">执业年限</p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">执业方向</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {lawyer.profile.practiceAreas.map((area) => (
                        <span
                          key={area}
                          className="badge bg-primary-50 text-primary-700"
                        >
                          {PRACTICE_AREA_LABELS[area]}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">服务地区</p>
                    <p className="text-gray-900 mt-0.5">
                      {lawyer.profile.serviceRegions.join('、')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <CreditCard className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">收费方式</p>
                    <p className="text-gray-900 mt-0.5">
                      {FEE_TYPE_LABELS[lawyer.profile.feeType]} · ¥
                      {lawyer.profile.feeAmount}
                      {lawyer.profile.feeType === 'hourly' && '/小时'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">联系方式</p>
                    <p className="text-gray-900 mt-0.5">{lawyer.user.phone}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">个人简介</h3>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {lawyer.profile.bio}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="card p-8">
              <h2 className="font-serif text-2xl font-bold text-gray-900 mb-2">
                预约咨询
              </h2>
              <p className="text-gray-500 mb-8">
                填写以下信息，律师将在24小时内确认您的预约
              </p>

              {message && (
                <div
                  className={cn(
                    'mb-6 p-4 rounded-xl flex items-start gap-3',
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

              <form onSubmit={handleSubmit} className="space-y-8">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                    <Calendar className="w-4 h-4" />
                    选择预约日期
                  </label>
                  <div className="grid grid-cols-3 md:grid-cols-7 gap-3">
                    {getDateOptions().map((date) => (
                      <button
                        key={date.value}
                        type="button"
                        onClick={() => setSelectedDate(date.value)}
                        className={cn(
                          'p-3 rounded-xl border-2 text-center transition-all',
                          selectedDate === date.value
                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-primary-300 hover:bg-primary-50/50'
                        )}
                      >
                        <p className="font-semibold">{date.label}</p>
                        <p className="text-xs text-gray-500 mt-1">{date.weekday}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                    <Clock className="w-4 h-4" />
                    选择预约时间
                  </label>
                  <div className="grid grid-cols-3 md:grid-cols-7 gap-3">
                    {TIME_SLOTS.map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setSelectedTime(time)}
                        className={cn(
                          'py-3 rounded-xl border-2 font-medium transition-all',
                          selectedTime === time
                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-primary-300 hover:bg-primary-50/50'
                        )}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                    咨询类型
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setIsFree(true)}
                      className={cn(
                        'p-4 rounded-xl border-2 flex items-center gap-3 transition-all text-left',
                        isFree
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-300'
                      )}
                    >
                      <div
                        className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center',
                          isFree ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500'
                        )}
                      >
                        <Gift className="w-6 h-6" />
                      </div>
                      <div>
                        <p className={cn('font-semibold', isFree ? 'text-primary-700' : 'text-gray-900')}>
                          免费咨询
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">首次15分钟免费</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFree(false)}
                      className={cn(
                        'p-4 rounded-xl border-2 flex items-center gap-3 transition-all text-left',
                        !isFree
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-300'
                      )}
                    >
                      <div
                        className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center',
                          !isFree ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500'
                        )}
                      >
                        <CreditCard className="w-6 h-6" />
                      </div>
                      <div>
                        <p className={cn('font-semibold', !isFree ? 'text-primary-700' : 'text-gray-900')}>
                          付费咨询
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          ¥{lawyer.profile.feeAmount}
                          {lawyer.profile.feeType === 'hourly' && '/小时'}
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-r from-primary-50 to-gold-50 border border-primary-100">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">预计费用</span>
                    <span className={cn(
                      'text-2xl font-bold',
                      isFree ? 'text-green-600' : 'text-primary-700'
                    )}>
                      {feeDisplay}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                    <FileText className="w-4 h-4" />
                    案情简述
                  </label>
                  <textarea
                    value={caseSummary}
                    onChange={(e) => setCaseSummary(e.target.value)}
                    placeholder="请简要描述您的法律问题，以便律师提前了解案情..."
                    rows={5}
                    className="input-field resize-none"
                  />
                  <p className="text-xs text-gray-400 mt-2 text-right">
                    {caseSummary.length}/500
                  </p>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                    <Upload className="w-4 h-4" />
                    上传材料（可选）
                  </label>
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50/50 transition-all">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">点击或拖拽文件到此处上传</p>
                    <p className="text-xs text-gray-400 mt-1">支持 PDF、Word、图片等格式</p>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  {uploadedFiles.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {uploadedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="w-5 h-5 text-primary-600 flex-shrink-0" />
                            <span className="text-sm text-gray-700 truncate">
                              {file.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="p-1 hover:bg-gray-200 rounded transition-colors"
                          >
                            <X className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={cn(
                    'w-full py-4 rounded-xl font-medium text-lg transition-all shadow-lg',
                    submitting
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:from-primary-700 hover:to-primary-800 hover:shadow-xl active:scale-[0.99]'
                  )}
                >
                  {submitting ? '提交中...' : '确认预约'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
