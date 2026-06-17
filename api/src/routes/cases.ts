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
  getAppointmentById,
  getCasesByAppointmentId,
  newId,
  createCaseFromAppointment,
  addFeePhase,
  updateFeePhase,
  deleteFeePhase,
  exportCaseFinance,
} from '../db.js';
import type {
  LegalCase,
  CaseNode,
  PaymentRecord,
  ConsultationRecord,
  FeePhase,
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

router.post('/from-appointment', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const { appointmentId, title } = req.body as { appointmentId: string; title?: string };
  if (!appointmentId) {
    res.status(400).json({ error: '缺少预约ID' });
    return;
  }
  const appointment = getAppointmentById(appointmentId);
  if (!appointment) {
    res.status(404).json({ error: '预约不存在' });
    return;
  }
  if (appointment.lawyerId !== req.userId) {
    res.status(403).json({ error: '只有预约对应律师可以转换' });
    return;
  }
  const existingCase = getCasesByAppointmentId(appointmentId);
  if (existingCase) {
    res.status(409).json({ error: '该预约已转换过案件' });
    return;
  }
  const newCase = createCaseFromAppointment(appointmentId, title);
  if (!newCase) {
    res.status(404).json({ error: '预约不存在' });
    return;
  }
  res.status(201).json(newCase);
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

router.get('/:id/export-finance', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  try {
    const csv = exportCaseFinance(req.params.id);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=case-${req.params.id}-finance.csv`);
    res.send(csv);
  } catch (err) {
    res.status(404).json({ error: (err as Error).message });
  }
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
    feePhases: [],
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

router.post('/:id/phases', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c) {
    res.status(404).json({ error: '案件不存在' });
    return;
  }
  if (c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const data = req.body as { name: string; amount: number; deadline?: string; remark?: string };
  if (!data.name || data.amount === undefined) {
    res.status(400).json({ error: '阶段名称和金额不能为空' });
    return;
  }
  if (typeof data.amount !== 'number' || isNaN(data.amount) || data.amount <= 0) {
    res.status(400).json({ error: '阶段金额必须大于0' });
    return;
  }
  const phase: FeePhase = {
    id: newId('phase'),
    name: data.name,
    amount: data.amount,
    deadline: data.deadline,
    status: 'pending',
    remark: data.remark,
  };
  try {
    const updated = addFeePhase(req.params.id, phase);
    res.status(201).json(updated);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.put('/:id/phases/:phaseId', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c || c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  if (req.body.amount !== undefined) {
    if (typeof req.body.amount !== 'number' || isNaN(req.body.amount) || req.body.amount <= 0) {
      res.status(400).json({ error: '阶段金额必须大于0' });
      return;
    }
  }
  try {
    const updated = updateFeePhase(req.params.id, req.params.phaseId, req.body);
    if (!updated) {
      res.status(404).json({ error: '阶段不存在' });
      return;
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.delete('/:id/phases/:phaseId', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c || c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  try {
    const updated = deleteFeePhase(req.params.id, req.params.phaseId);
    if (!updated) {
      res.status(404).json({ error: '阶段不存在' });
      return;
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.post('/:id/payments', authMiddleware, requireRole('lawyer'), (req: AuthRequest, res) => {
  const c = getCaseById(req.params.id);
  if (!c || c.lawyerId !== req.userId) {
    res.status(403).json({ error: '无权操作' });
    return;
  }
  const data = req.body as Partial<PaymentRecord>;
  if (data.amount === undefined || typeof data.amount !== 'number' || isNaN(data.amount) || data.amount <= 0) {
    res.status(400).json({ error: '收款金额必须为大于0的有效数字' });
    return;
  }
  if (data.phaseId) {
    const phase = c.feePhases.find((p) => p.id === data.phaseId);
    if (!phase) {
      res.status(400).json({ error: '对应的收费阶段不存在' });
      return;
    }
    const phasePaid = c.paymentRecords
      .filter((r) => r.phaseId === data.phaseId)
      .reduce((s, r) => s + r.amount, 0);
    if (phasePaid + data.amount > phase.amount) {
      res.status(400).json({ error: `收款金额超出阶段额度，阶段金额：${phase.amount}，已收：${phasePaid}，本次：${data.amount}` });
      return;
    }
  } else {
    const totalPaid = c.paymentRecords.reduce((s, r) => s + r.amount, 0);
    const totalRemaining = c.totalFee - totalPaid;
    if (data.amount > totalRemaining) {
      res.status(400).json({ error: `收款金额超出总待收金额，总费用：${c.totalFee}，已收：${totalPaid}，待收：${totalRemaining}，本次：${data.amount}` });
      return;
    }
  }
  const record: PaymentRecord = {
    id: newId('pay'),
    amount: data.amount,
    paidAt: data.paidAt || new Date().toISOString().slice(0, 10),
    remark: data.remark,
    phaseId: data.phaseId,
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
