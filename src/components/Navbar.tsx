import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scale, User, LogOut, Menu, X, ChevronDown, Shield, LayoutDashboard, Calendar, Briefcase } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isAdmin = user?.role === 'admin';
  const isLawyer = user?.role === 'lawyer';
  const isClient = user?.role === 'client';

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-primary-700 via-primary-600 to-primary-700 border-b border-gold-400/30 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-md">
                <Scale className="w-6 h-6 text-primary-800" />
              </div>
              <span className="font-serif text-xl font-bold text-white tracking-wide">
                法智<span className="text-gold-400">云</span>
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className="text-sm font-medium text-white/90 hover:text-gold-400 transition-colors duration-200"
            >
              首页
            </Link>
            {!isAdmin && (
              <Link
                to="/lawyers"
                className="text-sm font-medium text-white/90 hover:text-gold-400 transition-colors duration-200"
              >
                找律师
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin/verifications"
                className="text-sm font-medium text-white/90 hover:text-gold-400 transition-colors duration-200 flex items-center gap-1"
              >
                <Shield className="w-4 h-4" />
                核验管理
              </Link>
            )}
            {user && !isAdmin && (
              <>
                <Link
                  to="/appointments"
                  className="text-sm font-medium text-white/90 hover:text-gold-400 transition-colors duration-200"
                >
                  我的预约
                </Link>
                <Link
                  to="/cases"
                  className="text-sm font-medium text-white/90 hover:text-gold-400 transition-colors duration-200"
                >
                  我的案件
                </Link>
              </>
            )}
            {!isAdmin && (
              <Link
                to="/about"
                className="text-sm font-medium text-white/90 hover:text-gold-400 transition-colors duration-200"
              >
                关于我们
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors duration-200"
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover border-2 border-gold-400" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
                      {isAdmin ? (
                        <Shield className="w-4 h-4 text-primary-800" />
                      ) : (
                        <User className="w-4 h-4 text-primary-800" />
                      )}
                    </div>
                  )}
                  <span className="text-sm font-medium text-white">{user.name}</span>
                  {isAdmin && (
                    <span className="px-2 py-0.5 text-xs font-medium bg-gold-500 text-primary-900 rounded-full">
                      管理员
                    </span>
                  )}
                  <ChevronDown className={cn("w-4 h-4 text-gold-400 transition-transform duration-200", userMenuOpen && "rotate-180")} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 overflow-hidden animate-fade-in">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.phone}</p>
                      {isAdmin && (
                        <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 text-xs font-medium bg-amber-50 text-amber-700 rounded-full">
                          <Shield className="w-3 h-3" />
                          系统管理员
                        </span>
                      )}
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      {isAdmin ? '管理控制台' : '个人中心'}
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin/verifications"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                      >
                        <Shield className="w-4 h-4" />
                        核验管理
                      </Link>
                    )}
                    {!isAdmin && (
                      <>
                        <Link
                          to="/appointments"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                        >
                          <Calendar className="w-4 h-4" />
                          我的预约
                        </Link>
                        <Link
                          to="/cases"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                        >
                          <Briefcase className="w-4 h-4" />
                          我的案件
                        </Link>
                      </>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      退出登录
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-secondary !py-2 !px-5 !bg-transparent !text-white !border-white/30 hover:!bg-white/10 hover:!border-white/50">
                  登录
                </Link>
                <Link to="/register" className="btn-gold !py-2 !px-5">
                  注册
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-white/90 hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-primary-800/95 backdrop-blur border-t border-primary-600 animate-fade-in">
          <div className="px-4 py-4 space-y-2">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 rounded-lg">
              首页
            </Link>
            {!isAdmin && (
              <Link to="/lawyers" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 rounded-lg">
                找律师
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin/verifications" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 rounded-lg flex items-center gap-2">
                <Shield className="w-4 h-4" />
                核验管理
              </Link>
            )}
            {user && !isAdmin && (
              <>
                <Link to="/appointments" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 rounded-lg">
                  我的预约
                </Link>
                <Link to="/cases" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 rounded-lg">
                  我的案件
                </Link>
              </>
            )}
            {!isAdmin && (
              <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 rounded-lg">
                关于我们
              </Link>
            )}
            <div className="pt-3 border-t border-primary-600 space-y-2">
              {user ? (
                <>
                  <div className="px-4 py-2">
                    <p className="text-sm font-medium text-white flex items-center gap-2">
                      {user.name}
                      {isAdmin && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-gold-500 text-primary-900 rounded-full">
                          管理员
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-white/60">{user.phone}</p>
                  </div>
                  <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 rounded-lg flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4" />
                    {isAdmin ? '管理控制台' : '个人中心'}
                  </Link>
                  {isAdmin && (
                    <Link to="/admin/verifications" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 rounded-lg flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      核验管理
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 rounded-lg flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    退出登录
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-center text-sm text-white/90 hover:bg-white/10 rounded-lg">
                    登录
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 text-center btn-gold w-full">
                    注册
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
