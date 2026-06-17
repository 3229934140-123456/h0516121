import {
  APPOINTMENT_STATUS_LABELS,
  CASE_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  VERIFICATION_STATUS_LABELS,
  PHASE_STATUS_LABELS,
} from '../../shared/types';
import type { AppointmentStatus, CaseStatus, PaymentStatus, VerificationStatus, PhaseStatus } from '../../shared/types';
import { cn } from '@/lib/utils';

type StatusType = 'appointment' | 'case' | 'payment' | 'verification' | 'phase';

interface StatusBadgeProps {
  type: StatusType;
  status: AppointmentStatus | CaseStatus | PaymentStatus | VerificationStatus | PhaseStatus;
  className?: string;
}

const statusStyles: Record<StatusType, Record<string, string>> = {
  appointment: {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
    completed: 'bg-green-50 text-green-700 border-green-200',
    cancelled: 'bg-gray-50 text-gray-600 border-gray-200',
  },
  case: {
    consulting: 'bg-blue-50 text-blue-700 border-blue-200',
    accepted: 'bg-purple-50 text-purple-700 border-purple-200',
    in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
    closed: 'bg-gray-50 text-gray-600 border-gray-200',
  },
  payment: {
    unpaid: 'bg-red-50 text-red-700 border-red-200',
    partial: 'bg-amber-50 text-amber-700 border-amber-200',
    paid: 'bg-green-50 text-green-700 border-green-200',
  },
  verification: {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    verified: 'bg-green-50 text-green-700 border-green-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
  },
  phase: {
    pending: 'bg-gray-50 text-gray-600 border-gray-200',
    in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
    paid: 'bg-green-50 text-green-700 border-green-200',
  },
};

const statusLabels: Record<StatusType, Record<string, string>> = {
  appointment: APPOINTMENT_STATUS_LABELS,
  case: CASE_STATUS_LABELS,
  payment: PAYMENT_STATUS_LABELS,
  verification: VERIFICATION_STATUS_LABELS,
  phase: PHASE_STATUS_LABELS,
};

export default function StatusBadge({ type, status, className }: StatusBadgeProps) {
  const label = statusLabels[type][status as string] || status;
  const style = statusStyles[type][status as string] || 'bg-gray-50 text-gray-600 border-gray-200';

  return (
    <span className={cn('badge border', style, className)}>
      {label}
    </span>
  );
}
