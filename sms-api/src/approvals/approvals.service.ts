import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as mongoose from 'mongoose';
import { Approval, ApprovalDocument, ApprovalStatus, ApprovalPriority } from './entities/approval.schema';
import { CreateApprovalDto, ApproveRejectDto, CancelApprovalDto, ApprovalQueryDto } from './dto/create-approval.dto';

export interface ApprovalCallbacks {
  onApproved?: (approval: ApprovalDocument) => Promise<void>;
  onRejected?: (approval: ApprovalDocument) => Promise<void>;
  onStepCompleted?: (approval: ApprovalDocument, stepIndex: number) => Promise<void>;
}

@Injectable()
export class ApprovalsService {
  private callbacks: Map<string, ApprovalCallbacks> = new Map();

  constructor(@InjectModel(Approval.name) private approvalModel: Model<ApprovalDocument>) {}

  registerCallbacks(approvalType: string, callbacks: ApprovalCallbacks): void {
    this.callbacks.set(approvalType, callbacks);
  }

  async create(organizationId: string, branchId: string, userId: string, dto: CreateApprovalDto): Promise<ApprovalDocument> {
    if (!dto.steps || dto.steps.length === 0) {
      throw new BadRequestException('At least one approval step is required');
    }

    const steps = dto.steps.map((s, index) => ({
      role: s.role,
      status: 'pending',
      stepName: s.stepName || `Step ${index + 1}`,
      order: s.order || index + 1,
    }));

    // Sort steps by order
    steps.sort((a, b) => (a.order || 0) - (b.order || 0));

    const approvalData: Partial<Approval> = {
      type: dto.type,
      title: dto.title,
      description: dto.description,
      metadata: dto.metadata,
      organizationId: new mongoose.Types.ObjectId(organizationId),
      branchId: new mongoose.Types.ObjectId(branchId),
      submittedBy: new mongoose.Types.ObjectId(userId),
      steps,
      currentStep: 0,
      status: ApprovalStatus.PENDING,
      priority: (dto.priority as ApprovalPriority) || ApprovalPriority.NORMAL,
    };

    if (dto.entityId) {
      approvalData.entityId = new mongoose.Types.ObjectId(dto.entityId);
    }
    if (dto.entityType) {
      approvalData.entityType = dto.entityType;
    }
    if (dto.dueDate) {
      approvalData.dueDate = new Date(dto.dueDate);
    }

    return this.approvalModel.create(approvalData);
  }

  async findAll(organizationId: string, branchId: string, filters: ApprovalQueryDto): Promise<ApprovalDocument[]> {
    const query: any = {
      organizationId: new mongoose.Types.ObjectId(organizationId),
      branchId: new mongoose.Types.ObjectId(branchId),
      isDeleted: { $ne: true },
    };
    if (filters.type) query.type = filters.type;
    if (filters.status) query.status = filters.status;
    if (filters.priority) query.priority = filters.priority;
    if (filters.submittedBy) query.submittedBy = new mongoose.Types.ObjectId(filters.submittedBy);
    if (filters.entityId) query.entityId = new mongoose.Types.ObjectId(filters.entityId);
    if (filters.entityType) query.entityType = filters.entityType;

    return this.approvalModel.find(query)
      .populate('submittedBy', 'username email role')
      .populate('steps.approvedBy', 'username email role')
      .populate('cancelledBy', 'username email role')
      .sort({ priority: -1, createdAt: -1 })
      .exec();
  }

  async findPendingForUser(organizationId: string, branchId: string, userRole: string): Promise<ApprovalDocument[]> {
    const isSuperAdmin = userRole === 'super_admin';

    const filter: any = {
      organizationId: new mongoose.Types.ObjectId(organizationId),
      branchId: new mongoose.Types.ObjectId(branchId),
      isDeleted: { $ne: true },
      status: { $in: [ApprovalStatus.PENDING, ApprovalStatus.IN_PROGRESS] },
    };

    const all = await this.approvalModel.find(filter)
      .populate('submittedBy', 'username email role')
      .populate('steps.approvedBy', 'username email role')
      .sort({ priority: -1, dueDate: 1, createdAt: -1 })
      .exec();

    return all.filter(a => {
      if (a.currentStep >= a.steps.length) return false;
      const stepRole = a.steps[a.currentStep].role;
      return isSuperAdmin || stepRole === userRole;
    });
  }

  async findByEntity(entityId: string, entityType?: string): Promise<ApprovalDocument[]> {
    const query: any = {
      entityId: new mongoose.Types.ObjectId(entityId),
      isDeleted: { $ne: true },
    };
    if (entityType) query.entityType = entityType;

    return this.approvalModel.find(query)
      .populate('submittedBy', 'username email role')
      .populate('steps.approvedBy', 'username email role')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findBySubmitter(organizationId: string, branchId: string, userId: string): Promise<ApprovalDocument[]> {
    const filter: any = {
      organizationId: new mongoose.Types.ObjectId(organizationId),
      branchId: new mongoose.Types.ObjectId(branchId),
      submittedBy: new mongoose.Types.ObjectId(userId),
      isDeleted: { $ne: true },
    };

    return this.approvalModel.find(filter)
      .populate('submittedBy', 'username email role')
      .populate('steps.approvedBy', 'username email role')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<ApprovalDocument> {
    const doc = await this.approvalModel.findById(id)
      .populate('submittedBy', 'username email role')
      .populate('steps.approvedBy', 'username email role')
      .populate('cancelledBy', 'username email role')
      .exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Approval not found');
    return doc;
  }

  async processStep(id: string, userId: string, userRole: string, dto: ApproveRejectDto): Promise<ApprovalDocument> {
    const approval = await this.approvalModel.findById(id);
    if (!approval || approval.isDeleted) throw new NotFoundException('Approval not found');

    if (approval.status === ApprovalStatus.APPROVED || approval.status === ApprovalStatus.REJECTED) {
      throw new BadRequestException('This approval has already been finalized');
    }
    if (approval.status === ApprovalStatus.CANCELLED) {
      throw new BadRequestException('This approval has been cancelled');
    }
    if (approval.currentStep >= approval.steps.length) {
      throw new BadRequestException('No more steps to process');
    }

    const step = approval.steps[approval.currentStep];

    // Validate the user's role matches the step's required role (super_admin can approve any step)
    if (userRole !== 'super_admin' && step.role !== userRole) {
      throw new ForbiddenException(`This step requires approval from a user with the '${step.role}' role`);
    }

    step.status = dto.action;
    step.approvedBy = new mongoose.Types.ObjectId(userId) as any;
    step.comment = dto.comment;
    step.actionDate = new Date();

    const previousStatus = approval.status;

    if (dto.action === 'rejected') {
      approval.status = ApprovalStatus.REJECTED;
      approval.rejectionReason = dto.comment;
    } else if (approval.currentStep + 1 >= approval.steps.length) {
      approval.status = ApprovalStatus.APPROVED;
    } else {
      approval.currentStep += 1;
      approval.status = ApprovalStatus.IN_PROGRESS;
    }

    await approval.save();

    // Execute callbacks
    const callbacks = this.callbacks.get(approval.type);
    if (callbacks) {
      try {
        if (dto.action === 'approved') {
          await callbacks.onStepCompleted?.(approval, approval.currentStep - 1);
        }
        if (approval.status === ApprovalStatus.APPROVED && previousStatus !== ApprovalStatus.APPROVED) {
          await callbacks.onApproved?.(approval);
        } else if (approval.status === ApprovalStatus.REJECTED && previousStatus !== ApprovalStatus.REJECTED) {
          await callbacks.onRejected?.(approval);
        }
      } catch (error) {
        console.error(`Error executing approval callbacks for type ${approval.type}:`, error);
      }
    }

    return this.findOne(id);
  }

  async cancel(id: string, userId: string, dto: CancelApprovalDto): Promise<ApprovalDocument> {
    const approval = await this.approvalModel.findById(id);
    if (!approval || approval.isDeleted) throw new NotFoundException('Approval not found');

    if (approval.status === ApprovalStatus.APPROVED || approval.status === ApprovalStatus.REJECTED) {
      throw new BadRequestException('Cannot cancel a finalized approval');
    }

    approval.status = ApprovalStatus.CANCELLED;
    approval.cancelledReason = dto.reason;
    approval.cancelledBy = new mongoose.Types.ObjectId(userId) as any;

    await approval.save();
    return this.findOne(id);
  }

  async getApprovalStats(organizationId: string, branchId: string): Promise<{
    total: number;
    pending: number;
    inProgress: number;
    approved: number;
    rejected: number;
    cancelled: number;
    byType: Record<string, number>;
    byPriority: Record<string, number>;
  }> {
    const baseQuery = {
      organizationId: new mongoose.Types.ObjectId(organizationId),
      branchId: new mongoose.Types.ObjectId(branchId),
      isDeleted: { $ne: true },
    };

    const [statusCounts, typeCounts, priorityCounts] = await Promise.all([
      this.approvalModel.aggregate([
        { $match: baseQuery },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      this.approvalModel.aggregate([
        { $match: baseQuery },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
      this.approvalModel.aggregate([
        { $match: baseQuery },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
    ]);

    const statusMap = Object.fromEntries(statusCounts.map(s => [s._id, s.count]));
    const typeMap = Object.fromEntries(typeCounts.map(t => [t._id, t.count]));
    const priorityMap = Object.fromEntries(priorityCounts.map(p => [p._id, p.count]));

    return {
      total: (Object.values(statusMap) as number[]).reduce((a, b) => a + b, 0),
      pending: statusMap[ApprovalStatus.PENDING] || 0,
      inProgress: statusMap[ApprovalStatus.IN_PROGRESS] || 0,
      approved: statusMap[ApprovalStatus.APPROVED] || 0,
      rejected: statusMap[ApprovalStatus.REJECTED] || 0,
      cancelled: statusMap[ApprovalStatus.CANCELLED] || 0,
      byType: typeMap,
      byPriority: priorityMap,
    };
  }

  async remove(id: string): Promise<void> {
    const result = await this.approvalModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!result) throw new NotFoundException('Approval not found');
  }
}
