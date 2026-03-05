import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { CasesModule } from './modules/cases/cases.module';
import { MedicalOrganizationsModule } from './modules/medical-organizations/medical-organizations.module';
import { ContentModule } from './modules/content/content.module';
import { ChatbotModule } from './modules/chatbot/chatbot.module';
import { LineModule } from './modules/line/line.module';
import { MeasurementsModule } from './modules/measurements/measurements.module';
import { BSRSModule } from './modules/bsrs/bsrs.module';
import { ContactsModule } from './modules/contacts/contacts.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    OrganizationsModule,
    CasesModule,
    MedicalOrganizationsModule,
    ContentModule,
    ChatbotModule,
    LineModule,
    MeasurementsModule,
    BSRSModule,
    ContactsModule,
    AuditLogsModule,
  ],
})
export class AppModule {}
