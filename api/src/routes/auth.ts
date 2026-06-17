import { Router } from 'express';
import { hashPassword, verifyPassword } from '../utils/password.js';
import type { AuthRequest } from '../middleware/auth.js';
import { authMiddleware, signToken } from '../middleware/auth.js';
import {
  findUserByPhone,
  createUser,
  getLawyerProfileByUserId,
  getClientProfileByUserId,
  createLawyerProfile,
  createClientProfile,
  findUserById,
  newId,
} from '../db.js';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
} from '../../../shared/types.js';

const router = Router();

function stripPassword<T extends { passwordHash?: string }>(obj: T): Omit<T, 'passwordHash'> {
  const { passwordHash: _pw, ...rest } = obj;
  return rest;
}

router.post('/login', (req, res) => {
  const { phone, password } = req.body as LoginRequest;
  if (!phone || !password) {
    res.status(400).json({ error: '手机号和密码不能为空' });
    return;
  }
  const user = findUserByPhone(phone);
  if (!user) {
    res.status(401).json({ error: '手机号或密码错误' });
    return;
  }
  const valid = verifyPassword(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: '手机号或密码错误' });
    return;
  }
  const token = signToken(user.id, user.role);
  const profile =
    user.role === 'lawyer'
      ? getLawyerProfileByUserId(user.id)
      : user.role === 'client'
      ? getClientProfileByUserId(user.id)
      : undefined;

  const response: AuthResponse = {
    token,
    user: stripPassword(user) as User,
    profile,
  };
  res.json(response);
});

router.post('/register', (req, res) => {
  const data = req.body as RegisterRequest;
  if (!data.name || !data.phone || !data.password || !data.role) {
    res.status(400).json({ error: '请填写完整信息' });
    return;
  }
  if (findUserByPhone(data.phone)) {
    res.status(400).json({ error: '该手机号已注册' });
    return;
  }
  const passwordHash = hashPassword(data.password);
  const userId = newId('u');
  const user = createUser({
    id: userId,
    role: data.role,
    name: data.name,
    phone: data.phone,
    email: data.email,
    passwordHash,
    createdAt: new Date().toISOString(),
  });

  let profile: any;
  if (data.role === 'lawyer') {
    profile = createLawyerProfile({
      id: newId('lp'),
      userId,
      firm: data.firm || '',
      practiceAreas: data.practiceAreas || [],
      serviceRegions: data.serviceRegions || [],
      feeType: data.feeType || 'hourly',
      feeAmount: data.feeAmount || 0,
      bio: data.bio || '',
      licenseImage: data.licenseImage || '',
      verified: false,
      verificationStatus: 'pending',
      rating: 5.0,
      yearsOfExperience: 0,
    });
  } else if (data.role === 'client') {
    profile = createClientProfile({
      id: newId('cp'),
      userId,
    });
  }

  const token = signToken(userId, data.role);
  const response: AuthResponse = {
    token,
    user: stripPassword(user) as User,
    profile,
  };
  res.status(201).json(response);
});

router.get('/me', authMiddleware, (req: AuthRequest, res) => {
  const user = findUserById(req.userId!);
  if (!user) {
    res.status(404).json({ error: '用户不存在' });
    return;
  }
  const profile =
    user.role === 'lawyer'
      ? getLawyerProfileByUserId(user.id)
      : user.role === 'client'
      ? getClientProfileByUserId(user.id)
      : undefined;
  res.json({
    user: stripPassword(user),
    profile,
  });
});

export default router;
