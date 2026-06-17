import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  Mail,
  Lock,
  UserPlus,
  Scale,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export default function ClientRegister() {
  const navigate = useNavigate();
  const { register, isLoading, error, clearError, token } = useAuthStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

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

  const validateForm = () => {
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
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    clearError();
    if (!validateForm()) return;

    try {
      await register({
        role: 'client',
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        password
      });
      navigate('/');
    } catch (e: any) {
      setFormError(e.message || '注册失败');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-600 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gold-500 rounded-full opacity-10 blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md animate-fade-in-up">
        <Link to="/login" className="inline-flex items-center gap-2 text-primary-200 hover:text-white transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          返回登录
        </Link>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-500 rounded-2xl shadow-lg mb-4">
            <Scale className="w-8 h-8 text-primary-900" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-white mb-2">律法通</h1>
          <p className="text-primary-200">当事人注册</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-primary-900 mb-2">创建账户</h2>
          <p className="text-gray-500 mb-6">开启您的法律咨询之旅</p>

          {formError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-primary-700 hover:bg-primary-800 disabled:bg-primary-400 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
            >
              <UserPlus className="w-5 h-5" />
              {isLoading ? '注册中...' : '立即注册'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-center text-gray-500 text-sm">
              已有账户？
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium ml-1">
                立即登录
              </Link>
            </p>
            <p className="text-center text-gray-500 text-sm mt-3">
              您是律师？
              <Link to="/register/lawyer" className="text-primary-600 hover:text-primary-700 font-medium ml-1">
                律师注册入口
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-primary-300 text-sm mt-6">
          © 2024 律法通 专业法律服务平台
        </p>
      </div>
    </div>
  );
}
