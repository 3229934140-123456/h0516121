import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import {
  getCases,
  getCaseById,
  createCase,
  updateCase,
  addCaseNode,
  updateCaseNode,
  addPaymentRecord,
  addConsultationRecord,
  getAppointments,
  newId,
} from '../db.js';
import type {
  LegalCase,
  CaseNode,
  PaymentRecord,
  ConsultationRecord,
} from '../../../shared/types.js';

const router = Router();

router.get('/', authMiddleware, (req: AuthRequest, res) => {
  const filters: { lawyerId?: string; clientId?: string } = {};
  if (req.userRole === 'lawyer') filters.lawyerId = req.userId;
  else if (req.userRole === 'client') filters.clientId = req.userId;
  res.json(getCases(filters));
});

router.get('/history', authMiddleware, requireRole('client'), (req: AuthRequest, res) => {
  const appointments = getAppointments({ clientId: req.userId });
  const cases = getCases({ clientId: req.userId });
  res.json({ appointments, cases });
});

router.get('/:id', authMiddleware, (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c) {
    res.status(404).json({ error: '案件不存在' });
    return;
  }
  if (req.userRole !== 'admin' && c.lawyerId !== req.userId && c.clientId !== req.userId) {
    res.status(403).json({ error: '无权查看' });
    return;
  }
  res.json(c);
});

router.post('/', authMiddleware, (req: AuthRequest, res) => {
  const data = req.body as Partial<LegalCase>;
  if (!data.lawyerId || !data.title) {
    res.status(400).json({ error: '缺少必要信息' });
    return;
  }
  if (req.userRole === 'client' && data.clientId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  if (req.userRole === 'lawyer' && data.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const now = new Date().toISOString();
  const newCase = createCase({
    id: newId('case'),
    lawyerId: data.lawyerId,
    clientId: data.clientId || req.userId!,
    appointmentId: data.appointmentId,
    title: data.title,
    description: data.description || '',
    status: 'consulting',
    totalFee: data.totalFee || 0,
    paymentStatus: 'unpaid',
    paymentRecords: [],
    materials: [],
    nodes: [],
    consultationRecords: [],
    createdAt: now,
    updatedAt: now,
  });
  res.status(201).json(newCase);
});

router.put('/:id/accept', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c) {
    res.status(404).json({ error: '案件不存在' });
    return;
  }
  if (c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const updated = updateCase(req.params.id, { status: 'accepted' });
  res.json(updated);
});

router.put('/:id', authMiddleware, (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c) {
    res.status(404).json({ error: '案件不存在' });
    return;
  }
  if (c.lawyerId !== req.userId && req.userRole !== 'admin') {
    res.status(403).json({ error: '仅律师可编辑案件信息' });
    return;
  }
  const updated = updateCase(req.params.id, req.body);
  res.json(updated);
});

router.post('/:id/nodes', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c) {
    res.status(404).json({ error: '案件不存在' });
    return;
  }
  if (c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const data = req.body as Partial<CaseNode>;
  if (!data.title) {
    res.status(400).json({ error: '节点标题不能为空' });
    return;
  }
  const node: CaseNode = {
    id: newId('node'),
    title: data.title,
    date: data.date,
    description: data.description,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  const updated = addCaseNode(req.params.id, node);
  res.status(201).json(updated);
});

router.put('/:id/nodes/:nodeId', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c || c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const updated = updateCaseNode(req.params.id, req.params.nodeId, req.body);
  res.json(updated);
});

router.post('/:id/payments', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c || c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const data = req.body as Partial<PaymentRecord>;
  if (!data.amount) {
    res.status(400).json({ error: '金额不能为空' });
    return;
  }
  const record: PaymentRecord = {
    id: newId('pay'),
    amount: data.amount,
    paidAt: data.paidAt || new Date().toISOString().slice(0, 10),
    remark: data.remark,
  };
  const updated = addPaymentRecord(req.params.id, record);
  res.status(201).json(updated);
});

router.put('/:id/payment', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c || c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const updated = updateCase(req.params.id, {
    totalFee: req.body.totalFee ?? c.totalFee,
    paymentStatus: req.body.paymentStatus ?? c.paymentStatus,
  });
  res.json(updated);
});

router.post('/:id/records', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c || c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const data = req.body as Partial<ConsultationRecord>;
  if (!data.content) {
    res.status(400).json({ error: '记录内容不能为空' });
    return;
  }
  const record: ConsultationRecord = {
    id: newId('rec'),
    caseId: req.params.id,
    content: data.content,
    createdAt: new Date().toISOString(),
  };
  const updated = addConsultationRecord(req.params.id, record);
  res.status(201).json(updated);
});

export default router;
