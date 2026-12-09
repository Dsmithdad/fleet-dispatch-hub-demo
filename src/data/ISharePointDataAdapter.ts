import type {
  Foreman,
  Notification,
  RepairJob,
  Technician,
  Vehicle,
} from "./types";

export interface ISharePointDataAdapter {
  getVehicles(): Promise<Vehicle[]>;
  getRepairJobs(): Promise<RepairJob[]>;
  getForemen(): Promise<Foreman[]>;
  getTechnicians(): Promise<Technician[]>;
  getNotifications(): Promise<Notification[]>;
}
