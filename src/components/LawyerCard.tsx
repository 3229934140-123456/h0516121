import { Star, MapPin, Calendar, Clock, Briefcase, User } from 'lucide-react';
import { PRACTICE_AREA_LABELS, FEE_TYPE_LABELS, VERIFICATION_STATUS_LABELS } from '../../shared/types';
import type { LawyerWithProfile } from '../../shared/types';
import { cn } from '@/lib/utils';

interface LawyerCardProps {
  lawyer: LawyerWithProfile;
  onBook?: (lawyer: LawyerWithProfile) => void;
}

export default function LawyerCard({ lawyer, onBook }: LawyerCardProps) {
  const { profile } = lawyer;

  return (
    <div className="card p-6 group hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          {lawyer.avatar ? (
            <img
              src={lawyer.avatar}
              alt={lawyer.name}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-gold-200 shadow-md"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center border-2 border-gold-200">
              <User className="w-10 h-10 text-primary-600" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-serif text-lg font-semibold text-gray-900 truncate">{lawyer.name}</h3>
            {profile.verificationStatus === 'verified' || profile.verified ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-xs font-medium border border-green-200">
                {VERIFICATION_STATUS_LABELS.verified}
              </span>
            ) : profile.verificationStatus === 'pending' ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200">
                审核中
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-50 text-gray-600 text-xs font-medium border border-gray-200">
                待核验
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
            <span className="flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5 text-gold-500" />
              执业 {profile.yearsOfExperience} 年
            </span>
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-gold-500 fill-gold-500" />
              <span className="font-medium text-gray-700">{profile.rating.toFixed(1)}</span>
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {profile.practiceAreas.map((area) => (
              <span
                key={area}
                className="badge bg-gold-50 text-gold-700 border border-gold-200"
              >
                {PRACTICE_AREA_LABELS[area]}
              </span>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <MapPin className="w-4 h-4 text-primary-500" />
              <span>{profile.serviceRegions.join('、')}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              {profile.feeType === 'hourly' ? (
                <Clock className="w-4 h-4 text-primary-500" />
              ) : (
                <Calendar className="w-4 h-4 text-primary-500" />
              )}
              <span>
                {FEE_TYPE_LABELS[profile.feeType]}：
                <span className="font-semibold text-gold-600">¥{profile.feeAmount.toLocaleString()}</span>
                {profile.feeType === 'hourly' && <span className="text-gray-400">/小时</span>}
              </span>
            </div>
          </div>
        </div>
      </div>

      {profile.bio && (
        <p className="mt-4 text-sm text-gray-500 line-clamp-2 border-t border-gray-100 pt-4">
          {profile.bio}
        </p>
      )}

      <div className="mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={() => onBook?.(lawyer)}
          className={cn(
            "w-full btn-gold",
            "group-hover:from-gold-500 group-hover:to-gold-600"
          )}
        >
          立即预约
        </button>
      </div>
    </div>
  );
}
