import { IAppointmentRepository } from './contracts/IAppointmentRepository';
import { IAuthRepository } from './contracts/IAuthRepository';
import { ICatalogueRepository } from './contracts/ICatalogueRepository';
import { INotificationRepository } from './contracts/INotificationRepository';
import { IPatientRepository } from './contracts/IPatientRepository';
import { IPaymentRepository } from './contracts/IPaymentRepository';
import { IReportRepository } from './contracts/IReportRepository';
import { MockAppointmentRepository } from './mock/MockAppointmentRepository';
import { MockAuthRepository } from './mock/MockAuthRepository';
import { MockCatalogueRepository } from './mock/MockCatalogueRepository';
import { MockNotificationRepository } from './mock/MockNotificationRepository';
import { MockPatientRepository } from './mock/MockPatientRepository';
import { MockPaymentRepository } from './mock/MockPaymentRepository';
import { MockReportRepository } from './mock/MockReportRepository';

export interface RepositoryContainer {
  auth: IAuthRepository;
  patient: IPatientRepository;
  catalogue: ICatalogueRepository;
  appointment: IAppointmentRepository;
  payment: IPaymentRepository;
  report: IReportRepository;
  notification: INotificationRepository;
}

/**
 * Single dependency container.
 * In Phase 2, swap implementations when `appConfig.USE_MOCK_API` is false.
 */
export const repositories: RepositoryContainer = {
  auth: new MockAuthRepository(),
  patient: new MockPatientRepository(),
  catalogue: new MockCatalogueRepository(),
  appointment: new MockAppointmentRepository(),
  payment: new MockPaymentRepository(),
  report: new MockReportRepository(),
  notification: new MockNotificationRepository(),
};
