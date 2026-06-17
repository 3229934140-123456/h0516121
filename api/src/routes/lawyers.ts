import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import {
  getAllLawyers,
  getLawyerWithProfile,
  getLawyerProfileByUserId,
  updateLawyerProfile,
  findUserById,
} from '../db.js';
import type { User } from '../../../shared/types.js';

const router = Router();

router.get('/', (req, res) => {
  const { area, region, feeType } = req.query;
  const lawyers = getAllLawyers({
    area: area as string | undefined,
    region: region as string | undefined,
    feeType: feeType as string | undefined,
  });
  const result = lawyers.map(({ user, profile }) => ({
    user: {
      id: user.id,
      role: user.role,
      name: user.name,
      phone: user.phone,
      email: user.email,
      avatar: user.avatar,
      createdAt: user.createdAt,
    } as User,
    profile,
  }));
  res.json(result);
});

router.get('/:id', (req, res) => {
  const data = getLawyerWithProfile(req.params.id);
  if (!data) {
    res.status(404).json({ error: '律师不存在' });
    return;
  }
  res.json({
    user: {
      id: data.user.id,
      role: data.user.role,
      name: data.user.name,
      phone: data.user.phone,
      email: data.user.email,
      avatar: data.user.avatar,
      createdAt: data.user.createdAt,
    } as User,
    profile: data.profile,
  });
});

router.put('/profile', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const profile = getLawyerProfileByUserId(req.userId!);
  if (!profile) {
    res.status(404).json({ error: '律师信息不存在' });
    return;
  }
  const updated = updateLawyerProfile(req.userId!, req.body);
  res.json(updated);
});

router.post('/verify', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const { licenseImage } = req.body;
  const updated = updateLawyerProfile(req.userId!, { licenseImage });
  res.json(updated);
});

export default router;
