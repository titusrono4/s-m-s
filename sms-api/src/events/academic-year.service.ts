import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AcademicYear, AcademicYearDocument } from './entities/academic-year.schema';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';

@Injectable()
export class AcademicYearService {
  constructor(@InjectModel(AcademicYear.name) private academicYearModel: Model<AcademicYearDocument>) {}

  async create(organizationId: string, branchId: string, dto: CreateAcademicYearDto): Promise<AcademicYearDocument> {
    return this.academicYearModel.create({ ...dto, organizationId, branchId } as any);
  }

  async findAll(organizationId: string, branchId: string): Promise<AcademicYearDocument[]> {
    return this.academicYearModel
      .find({ organizationId, branchId, isDeleted: false } as any)
      .sort({ name: -1 })
      .exec();
  }

  async findOne(id: string): Promise<AcademicYearDocument> {
    const doc = await this.academicYearModel.findById(id).exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Academic year not found');
    return doc;
  }

  async update(id: string, dto: UpdateAcademicYearDto): Promise<AcademicYearDocument> {
    const doc = await this.academicYearModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Academic year not found');
    return doc;
  }

  async remove(id: string): Promise<void> {
    const result = await this.academicYearModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).exec();
    if (!result) throw new NotFoundException('Academic year not found');
  }

  async setCurrent(id: string): Promise<AcademicYearDocument> {
    const doc = await this.academicYearModel.findById(id).exec();
    if (!doc || doc.isDeleted) throw new NotFoundException('Academic year not found');

    // Unset current on all others for this org/branch
    await this.academicYearModel.updateMany(
      { organizationId: doc.organizationId, branchId: doc.branchId } as any,
      { isCurrent: false },
    );

    // Set this one as current
    return this.academicYearModel.findByIdAndUpdate(id, { isCurrent: true }, { new: true }).exec() as Promise<AcademicYearDocument>;
  }

  async getCurrent(organizationId: string, branchId: string): Promise<AcademicYearDocument | null> {
    return this.academicYearModel
      .findOne({ organizationId, branchId, isCurrent: true, isDeleted: false } as any)
      .exec();
  }
}
