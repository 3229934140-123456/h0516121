import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { authMiddleware } from '../middleware/auth.js';
import {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  newId,
} from '../db.js';
import type { Appointment } from '../../../shared/types.js';

const router = Router();

router.get('/', authMiddleware, (req: AuthRequest, res) => {
  const filters: { lawyerId?: string; clientId?: string } = {};
  if (req.userRole === 'lawyer') filters.lawyerId = req.userId;
  else if (req.userRole === 'client') filters.clientId = req.userId;
  const list = getAppointments(filters);
  res.json(list);
});

router.get('/:id', authMiddleware, (req: AuthRequest, res) => {
  const apt = getAppointmentById(req.params.id);
  if (!apt) {
    res.status(404).json({ error: '预约不存在' });
    return;
  }
  if (req.userRole !== 'admin' && apt.lawyerId !== req.userId && apt.clientId !== req.userId) {
    res.status(403).json({ error: '无权查看' });
    return;
  }
  res.json(apt);
});

router.post('/', authMiddleware, (req: AuthRequest, res) => {
  if (req.userRole !== 'client') {
    res.status(403).json({ error: '仅当事人可创建预约' });
    return;
  }
  const data = req.body as Partial<Appointment>;
  if (!data.lawyerId || !data.appointmentTime) {
    res.status(400).json({ error: '请选择律师和预约时间' });
    return;
  }
  const apt = createAppointment({
    id: newId('apt'),
    lawyerId: data.lawyerId,
    clientId: req.userId!,
    appointmentTime: data.appointmentTime,
    duration: data.duration || 60,
    isFree: data.isFree ?? true,
    fee: data.fee || 0,
    caseSummary: data.caseSummary || '',
    materials: data.materials || [],
    status: 'pending',
    createdAt: new Date().toISOString(),
  });
  res.status(201).json(apt);
});

router.put('/:id', authMiddleware, (req: AuthRequest, res) => {
  const apt = getAppointmentById(req.params.id);
  if (!apt) {
    res.status(404).json({ error: '预约不存在' });
    return;
  }
  if (apt.lawyerId !== req.userId && apt.clientId !== req.userId && req.userRole !== 'admin') {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const updated = updateAppointment(req.params.id, req.body);
  res.json(updated);
});

export default router;
