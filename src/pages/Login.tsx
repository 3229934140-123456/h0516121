import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Lock, Eye, EyeOff, LogIn, Scale, AlertCircle, Shield, User } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';

type QuickRole = 'client' | 'lawyer' | 'admin' | null;

export default function Login() {
  const navigate = useNavigate();
  const { login, isLoading, error, clearError, token } = useAuthStore();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [selectedRole, setSelectedRole] = useState<QuickRole>(null);

  const quickAccounts: { role: QuickRole; label: string; icon: any; phone: string; password: string; desc: string }[] = [
    { role: 'client', label: '当事人', icon: User, phone: '13900000001', password: '123456', desc: '查看预约和案件' },
    { role: 'lawyer', label: '律师', icon: User, phone: '13800000001', password: '123456', desc: '处理案件和预约' },
    { role: 'admin', label: '管理员', icon: Shield, phone: '13000000001', password: '123456', desc: '核验管理和后台' },
  ];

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

  const handleRoleSelect = (role: QuickRole) => {
    const account = quickAccounts.find((a) => a.role === role);
    if (account) {
      setPhone(account.phone);
      setPassword(account.password);
      setSelectedRole(role);
      setFormError('');
    }
  };

  const validateForm = () => {
    if (!phone.trim()) {
      setFormError('请输入手机号');
      return false;
    }
    if (!/^1[3-9]\d{9}$/.test(phone.trim())) {
      setFormError('请输入有效的手机号');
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
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setFormError('');
    if (!validateForm()) return;

    try {
      await login(phone.trim(), password);
      navigate('/');
    } catch (e: any) {
      setFormError(e.message || '登录失败');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-600 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gold-500 rounded-full opacity-10 blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md animate-fade-in-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-500 rounded-2xl shadow-lg mb-4">
            <Scale className="w-8 h-8 text-primary-900" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-white mb-2">法智云</h1>
          <p className="text-primary-200">专业法律服务平台</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-primary-900 mb-2">欢迎回来</h2>
          <p className="text-gray-500 mb-6">请登录您的账户</p>

          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-3">快捷登录（演示账号）：</p>
            <div className="grid grid-cols-3 gap-2">
              {quickAccounts.map(({ role, label, icon: Icon, desc }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSelect(role)}
                  className={cn(
                    'p-3 rounded-xl border-2 transition-all text-center',
                    selectedRole === role
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                  )}
                >
                  <div className={cn(
                    'w-8 h-8 rounded-lg mx-auto mb-1 flex items-center justify-center',
                    selectedRole === role ? 'bg-primary-100' : 'bg-gray-100'
                  )}>
                    <Icon className={cn(
                      'w-4 h-4',
                      selectedRole === role ? 'text-primary-600' : 'text-gray-500'
                    )} />
                  </div>
                  <p className={cn(
                    'text-xs font-medium',
                    selectedRole === role ? 'text-primary-700' : 'text-gray-700'
                  )}>
                    {label}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                </button>
              ))}
            </div>
            {selectedRole && (
              <p className="text-xs text-gray-500 mt-2 text-center">
                管理员账号：<span className="font-mono text-primary-600">13000000001</span> / <span className="font-mono text-primary-600">123456</span>
              </p>
            )}
          </div>

          {formError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">手机号</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setSelectedRole(null);
                  }}
                  placeholder="请输入手机号"
                  className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setSelectedRole(null);
                  }}
                  placeholder="请输入密码"
                  className="w-full pl-11 pr-11 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-primary-700 hover:bg-primary-800 disabled:bg-primary-400 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
            >
              <LogIn className="w-5 h-5" />
              {isLoading ? '登录中...' : '登 录'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-center text-gray-500 text-sm">
              还没有账户？
              <Link to="/register/lawyer" className="text-primary-600 hover:text-primary-700 font-medium ml-1">
                注册律师
              </Link>
              <span className="mx-2 text-gray-300">|</span>
              <Link to="/register/client" className="text-primary-600 hover:text-primary-700 font-medium">
                注册当事人
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-primary-300 text-sm mt-6">
          © 2024 法智云 专业法律服务平台
        </p>
      </div>
    </div>
  );
}
