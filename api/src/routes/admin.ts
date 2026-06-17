import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import {
  getPendingVerifications,
  verifyLawyer,
  getAllVerificationHistory,
  getVerificationHistoryByLawyer,
  findUserById,
  getAllLawyers,
} from '../db.js';

const router = Router();

router.get('/dashboard-stats', authMiddleware, requireRole('admin'), (_req: AuthRequest, res) => {
  const pendingVerifications = getPendingVerifications().length;
  const allLawyers = getAllLawyers(undefined, true);
  const totalLawyers = allLawyers.length;
  const verifiedLawyers = allLawyers.filter((l) => l.profile.verificationStatus === 'verified').length;
  const rejectedLawyers = allLawyers.filter((l) => l.profile.verificationStatus === 'rejected').length;
  const recentHistory = getAllVerificationHistory(5);
  res.json({
    pendingVerifications,
    totalLawyers,
    verifiedLawyers,
    rejectedLawyers,
    recentHistory,
  });
});

router.get('/pending-verifications', authMiddleware, requireRole('admin'), (_req: AuthRequest, res) => {
  const list = getPendingVerifications();
  res.json(list);
});

router.put('/verify/:userId', authMiddleware, requireRole('admin'), (req: AuthRequest, res) => {
  const { userId } = req.params;
  const { action, reason } = req.body as { action: 'approve' | 'reject'; reason?: string };
  if (!action || (action !== 'approve' && action !== 'reject')) {
    res.status(400).json({ error: 'action 必须为 approve 或 reject' });
    return;
  }

  const adminUser = req.userId ? findUserById(req.userId) : null;
  const profile = verifyLawyer(
    userId,
    action,
    reason,
    req.userId,
    adminUser?.name
  );
  if (!profile) {
    res.status(404).json({ error: '律师档案不存在' });
    return;
  }
  res.json(profile);
});

router.get('/verification-history', authMiddleware, requireRole('admin'), (_req: AuthRequest, res) => {
  const history = getAllVerificationHistory(100);
  res.json(history);
});

router.get('/verification-history/:lawyerUserId', authMiddleware, requireRole('admin'), (req: AuthRequest, res) => {
  const { lawyerUserId } = req.params;
  const history = getVerificationHistoryByLawyer(lawyerUserId);
  res.json(history);
});

export default router;
