import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SystemSettings, SystemSettingsSchema } from './system-settings.schema';
import { SystemSettingsService } from './system-settings.service';
import { SystemSettingsController } from './system-settings.controller';
import { OrganizationSchema } from '../components/organization/entities/organization.schema';
import { OrganizationBranchSchema } from '../components/organization-branch/entities/organization-branch.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SystemSettings.name, schema: SystemSettingsSchema },
      { name: 'Organization', schema: OrganizationSchema },
      { name: 'OrganizationBranch', schema: OrganizationBranchSchema },
    ]),
  ],
  providers: [SystemSettingsService],
  controllers: [SystemSettingsController],
  exports: [SystemSettingsService],
})
export class SystemSettingsModule {}
