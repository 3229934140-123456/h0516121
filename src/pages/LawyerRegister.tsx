import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  Mail,
  Lock,
  Building2,
  Briefcase,
  MapPin,
  DollarSign,
  FileText,
  Upload,
  ArrowLeft,
  ArrowRight,
  Check,
  Scale,
  AlertCircle,
  X,
  Image as ImageIcon
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { uploadApi } from '@/lib/api';
import {
  CITIES,
  PRACTICE_AREA_LABELS,
  FEE_TYPE_LABELS,
  type PracticeArea,
  type FeeType
} from '../../shared/types';

export default function LawyerRegister() {
  const navigate = useNavigate();
  const { register, isLoading, error, clearError, token } = useAuthStore();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState('');
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firm, setFirm] = useState('');
  const [practiceAreas, setPracticeAreas] = useState<PracticeArea[]>([]);
  const [serviceRegions, setServiceRegions] = useState<string[]>([]);
  const [feeType, setFeeType] = useState<FeeType>('hourly');
  const [feeAmount, setFeeAmount] = useState('');
  const [bio, setBio] = useState('');
  const [licenseImage, setLicenseImage] = useState('');
  const [licenseFileName, setLicenseFileName] = useState('');

  useEffect(() => {
    if (token) {
      navigate('/');
    }
  }, [token, navigate]);

  useEffect(() => {
    if (error) {
      setFormError(error);
    }
  }, [error]);

  const togglePracticeArea = (area: PracticeArea) => {
    setPracticeAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };

  const toggleServiceRegion = (city: string) => {
    setServiceRegions(prev =>
      prev.includes(city) ? prev.filter(c => c !== city) : [...prev, city]
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFormError('');
    try {
      const res = await uploadApi.file(file);
      setLicenseImage(res.url);
      setLicenseFileName(res.name || file.name);
    } catch (err: any) {
      setFormError(err.message || '文件上传失败');
    } finally {
      setUploading(false);
    }
  };

  const validateStep1 = () => {
    if (!name.trim()) {
      setFormError('请输入姓名');
      return false;
    }
    if (!phone.trim()) {
      setFormError('请输入手机号');
      return false;
    }
    if (!/^1[3-9]\d{9}$/.test(phone.trim())) {
      setFormError('请输入有效的手机号');
      return false;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('请输入有效的邮箱');
      return false;
    }
    if (!password) {
      setFormError('请输入密码');
      return false;
    }
    if (password.length < 6) {
      setFormError('密码至少6位');
      return false;
    }
    if (!firm.trim()) {
      setFormError('请输入律所名称');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (practiceAreas.length === 0) {
      setFormError('请至少选择一个执业方向');
      return false;
    }
    if (serviceRegions.length === 0) {
      setFormError('请至少选择一个服务地区');
      return false;
    }
    if (!feeAmount || Number(feeAmount) <= 0) {
      setFormError('请输入有效的收费金额');
      return false;
    }
    if (!bio.trim()) {
      setFormError('请输入个人简介');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (!licenseImage) {
      setFormError('请上传律师执业证');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    setFormError('');
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    setStep(step + 1);
  };

  const handlePrev = () => {
    setFormError('');
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    clearError();
    if (!validateStep3()) return;

    try {
      await register({
        role: 'lawyer',
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        password,
        firm: firm.trim(),
        practiceAreas,
        serviceRegions,
        feeType,
        feeAmount: Number(feeAmount),
        bio: bio.trim(),
        licenseImage
      });
      navigate('/');
    } catch (e: any) {
      setFormError(e.message || '注册失败');
    }
  };

  const stepLabels = ['基本信息', '执业信息', '上传证件'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 py-8 px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-600 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gold-500 rounded-full opacity-10 blur-3xl"></div>
      </div>

      <div className="relative max-w-2xl mx-auto animate-fade-in-up">
        <Link to="/login" className="inline-flex items-center gap-2 text-primary-200 hover:text-white transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          返回登录
        </Link>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gold-500 rounded-2xl shadow-lg mb-3">
            <Scale className="w-7 h-7 text-primary-900" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-white">律师注册</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex items-center justify-between mb-8">
            {stepLabels.map((label, index) => (
              <div key={label} className="flex items-center flex-1">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                    step > index + 1
                      ? 'bg-green-500 text-white'
                      : step === index + 1
                      ? 'bg-primary-700 text-white'
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                    {step > index + 1 ? <Check className="w-4 h-4" /> : index + 1}
                  </div>
                  <span className={`text-sm font-medium hidden sm:block ${
                    step >= index + 1 ? 'text-primary-900' : 'text-gray-400'
                  }`}>
                    {label}
                  </span>
                </div>
                {index < stepLabels.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-3 ${
                    step > index + 1 ? 'bg-green-500' : 'bg-gray-200'
                  }`}></div>
                )}
              </div>
            ))}
          </div>

          {formError && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="space-y-5 animate-fade-in">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">姓名</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="请输入真实姓名"
                      className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">手机号</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="请输入手机号"
                      className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">邮箱（选填）</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="请输入邮箱"
                      className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">密码</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="请设置密码（至少6位）"
                      className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">所属律所</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={firm}
                      onChange={(e) => setFirm(e.target.value)}
                      placeholder="请输入律师事务所名称"
                      className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    执业方向（可多选）
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Object.entries(PRACTICE_AREA_LABELS).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => togglePracticeArea(key as PracticeArea)}
                        className={`px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                          practiceAreas.includes(key as PracticeArea)
                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-gray-300 text-gray-600'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    服务地区（可多选）
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {CITIES.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => toggleServiceRegion(city)}
                        className={`px-3 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                          serviceRegions.includes(city)
                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-gray-300 text-gray-600'
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">收费方式</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        value={feeType}
                        onChange={(e) => setFeeType(e.target.value as FeeType)}
                        className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all appearance-none bg-white"
                      >
                        {Object.entries(FEE_TYPE_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      收费金额（{feeType === 'hourly' ? '元/小时' : '元'}）
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="number"
                        min="0"
                        value={feeAmount}
                        onChange={(e) => setFeeAmount(e.target.value)}
                        placeholder="请输入金额"
                        className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    个人简介
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={5}
                    placeholder="请介绍您的执业经历、专业领域、成功案例等..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6 animate-fade-in">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    上传律师执业证
                  </label>
                  {!licenseImage ? (
                    <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-all">
                      <Upload className="w-10 h-10 text-gray-400 mb-3" />
                      <p className="text-sm font-medium text-gray-700 mb-1">点击上传律师执业证</p>
                      <p className="text-xs text-gray-400">支持 JPG、PNG 格式</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="relative rounded-xl overflow-hidden border border-gray-200">
                      <div className="aspect-video bg-gray-100 flex items-center justify-center">
                        <ImageIcon className="w-12 h-12 text-gray-400" />
                      </div>
                      <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-between">
                        <span className="text-sm text-gray-700 truncate">{licenseFileName}</span>
                        <button
                          type="button"
                          onClick={() => { setLicenseImage(''); setLicenseFileName(''); }}
                          className="text-red-500 hover:text-red-600 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                  {uploading && (
                    <p className="mt-2 text-sm text-primary-600">上传中...</p>
                  )}
                </div>

                <div className="bg-primary-50 border border-primary-100 rounded-xl p-4">
                  <h4 className="font-semibold text-primary-900 mb-2">注册信息确认</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p><span className="text-gray-500">姓名：</span>{name}</p>
                    <p><span className="text-gray-500">手机号：</span>{phone}</p>
                    <p><span className="text-gray-500">律所：</span>{firm}</p>
                    <p><span className="text-gray-500">执业方向：</span>{practiceAreas.map(a => PRACTICE_AREA_LABELS[a]).join('、')}</p>
                    <p><span className="text-gray-500">服务地区：</span>{serviceRegions.join('、')}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 mt-8">
              {step > 1 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="flex-1 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                  上一步
                </button>
              )}
              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 py-3 bg-primary-700 hover:bg-primary-800 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                >
                  下一步
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isLoading || uploading}
                  className="flex-1 py-3 bg-primary-700 hover:bg-primary-800 disabled:bg-primary-400 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                >
                  <Check className="w-5 h-5" />
                  {isLoading ? '注册中...' : '完成注册'}
                </button>
              )}
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-center text-gray-500 text-sm">
              已有账户？
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium ml-1">
                立即登录
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
