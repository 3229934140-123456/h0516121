import { useState, useEffect } from 'react';
import { Search, Scale, Users, Award, MapPin, Clock, Star, ChevronRight, Filter, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { lawyerApi } from '@/lib/api';
import { PRACTICE_AREA_LABELS, FEE_TYPE_LABELS, CITIES } from '../../shared/types';
import type { User as UserType, LawyerProfile } from '../../shared/types';
import { cn } from '@/lib/utils';

export default function Home() {
  const navigate = useNavigate();
  const [lawyers, setLawyers] = useState<Array<{ user: UserType; profile: LawyerProfile }>>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedFeeType, setSelectedFeeType] = useState<string>('');

  const fetchLawyers = async () => {
    setLoading(true);
    try {
      const params: { area?: string; region?: string; feeType?: string } = {};
      if (selectedArea) params.area = selectedArea;
      if (selectedCity) params.region = selectedCity;
      if (selectedFeeType) params.feeType = selectedFeeType;
      const data = await lawyerApi.list(params);
      const filtered = searchQuery
        ? data.filter(
            (item) =>
              item.user.name.includes(searchQuery) ||
              item.profile.firm.includes(searchQuery)
          )
        : data;
      setLawyers(filtered);
    } catch (error) {
      console.error('获取律师列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLawyers();
  }, [selectedArea, selectedCity, selectedFeeType]);

  const handleSearch = () => {
    fetchLawyers();
  };

  const stats = [
    { icon: Users, label: '认证律师', value: '500+', color: 'text-blue-400' },
    { icon: Scale, label: '服务案件', value: '10,000+', color: 'text-green-400' },
    { icon: Award, label: '好评率', value: '98%', color: 'text-yellow-400' },
    { icon: MapPin, label: '覆盖城市', value: '50+', color: 'text-purple-400' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-primary-800 via-primary-700 to-primary-600 text-white">
        <div className="container mx-auto px-6 py-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-6 animate-fade-in-up">
              专业法律服务 就在您身边
            </h1>
            <p className="text-lg text-primary-100 mb-10 animate-fade-in-up stagger-1">
              汇聚全国优秀律师，为您提供专业、高效、贴心的法律咨询与服务
            </p>
            <div className="flex items-center gap-3 bg-white rounded-2xl p-2 shadow-2xl animate-fade-in-up stagger-2">
              <div className="flex items-center flex-1 px-4">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索律师姓名、律所名称..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="flex-1 px-3 py-3 bg-transparent text-gray-800 placeholder-gray-400 focus:outline-none"
                />
              </div>
              <button
                onClick={handleSearch}
                className="px-8 py-3 bg-gradient-to-r from-gold-400 to-gold-500 text-white font-medium rounded-xl hover:from-gold-500 hover:to-gold-600 transition-all shadow-lg"
              >
                搜索律师
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={cn(
                  'text-center animate-fade-in-up',
                  `stagger-${index + 1}`
                )}
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 mb-3">
                  <stat.icon className={cn('w-6 h-6', stat.color)} />
                </div>
                <div className="text-2xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-primary-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-10">
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Filter className="w-5 h-5 text-primary-600" />
            <h2 className="font-semibold text-gray-900">筛选条件</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                执业方向
              </label>
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="input-field"
              >
                <option value="">全部方向</option>
                {Object.entries(PRACTICE_AREA_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                服务地区
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="input-field"
              >
                <option value="">全部地区</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                收费方式
              </label>
              <select
                value={selectedFeeType}
                onChange={(e) => setSelectedFeeType(e.target.value)}
                className="input-field"
              >
                <option value="">全部方式</option>
                {Object.entries(FEE_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">
            推荐律师
            <span className="ml-3 text-sm font-normal text-gray-500">
              共 {lawyers.length} 位律师
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="flex gap-4 mb-4">
                  <div className="w-20 h-20 rounded-full bg-gray-200" />
                  <div className="flex-1">
                    <div className="h-5 bg-gray-200 rounded w-24 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-32 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-20" />
                  </div>
                </div>
                <div className="h-20 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : lawyers.length === 0 ? (
          <div className="card p-16 text-center">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无符合条件的律师</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lawyers.map((item, index) => (
              <div
                key={item.user.id}
                className={cn(
                  'card p-6 cursor-pointer hover:-translate-y-1 transition-all duration-300 animate-fade-in-up',
                  `stagger-${Math.min(index + 1, 5)}`
                )}
                onClick={() => navigate(`/lawyer/${item.user.id}`)}
              >
                <div className="flex gap-4 mb-4">
                  <div className="relative">
                    {item.user.avatar ? (
                      <img
                        src={item.user.avatar}
                        alt={item.user.name}
                        className="w-20 h-20 rounded-full object-cover border-4 border-primary-50"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-2xl font-bold">
                        {item.user.name.charAt(0)}
                      </div>
                    )}
                    {item.profile.verified && (
                      <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-gold-500 rounded-full flex items-center justify-center border-2 border-white">
                        <Award className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg text-gray-900 truncate">
                        {item.user.name}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600 truncate mb-1">
                      {item.profile.firm}
                    </p>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{item.profile.yearsOfExperience}年</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-gold-500 fill-gold-500" />
                        <span>{item.profile.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {item.profile.practiceAreas.slice(0, 3).map((area) => (
                    <span
                      key={area}
                      className="badge bg-primary-50 text-primary-700"
                    >
                      {PRACTICE_AREA_LABELS[area]}
                    </span>
                  ))}
                </div>

                <p className="text-sm text-gray-600 line-clamp-2 mb-4 min-h-[40px]">
                  {item.profile.bio}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div>
                    <span className="text-xs text-gray-500">
                      {FEE_TYPE_LABELS[item.profile.feeType]}
                    </span>
                    <p className="text-lg font-bold text-primary-700">
                      ¥{item.profile.feeAmount}
                      {item.profile.feeType === 'hourly' && '/小时'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-primary-600 font-medium text-sm">
                    查看详情
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
