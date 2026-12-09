export interface SharePointChoice {
  Value: string;
}

export interface SharePointLookup {
  Id: number;
  Value: string;
}

export interface Vehicle {
  ID: number;
  Title: string;
  vehicleId?: string;
  unitNumber: string;
  makeModel: string;
  year?: string;
  vin?: string;
  vehicleType?: SharePointChoice;
  mileage?: string;
  foremanId?: SharePointLookup;
  department?: string;
}

export interface RepairJob {
  ID: number;
  Title: string;
  repairJobId?: string;
  title: string;
  description?: string;
  status: SharePointChoice;
  priority?: SharePointChoice;
  intakeDate?: string;
  completedDate?: string;
  estimatedCost?: number;
  workPerformed?: string;
  vehicleId: SharePointLookup;
  technicianId?: SharePointLookup;
}

export interface Foreman {
  ID: number;
  Title: string;
  foremanId?: string;
  name: string;
  fleet?: string;
  email?: string;
  phone?: string;
  teamsHandle?: string;
  department?: string;
  active?: boolean;
}

export interface Technician {
  ID: number;
  Title: string;
  technicianId?: string;
  name: string;
  specialty?: SharePointChoice;
  bay?: string;
  available?: boolean;
}

export interface Notification {
  ID: number;
  Title: string;
  notificationId?: string;
  subject: string;
  message?: string;
  channel: SharePointChoice;
  status: SharePointChoice;
  sentAt?: string;
  recipientName?: string;
  unitNumber?: string;
  repairJobId?: SharePointLookup;
  foremanId?: SharePointLookup;
}
