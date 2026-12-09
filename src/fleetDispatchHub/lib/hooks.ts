import { useQuery, type UseQueryResult } from "@tanstack/react-query";

import type {
  Foreman,
  Notification,
  RepairJob,
  Technician,
  Vehicle,
} from "../../data/types";
import { useDataAdapter } from "./data-adapter-context";

export function useVehicles(): UseQueryResult<Vehicle[], Error> {
  const adapter = useDataAdapter();
  return useQuery({
    queryKey: ["vehicles"],
    queryFn: () => adapter.getVehicles(),
  });
}

export function useRepairJobs(): UseQueryResult<RepairJob[], Error> {
  const adapter = useDataAdapter();
  return useQuery({
    queryKey: ["repairJobs"],
    queryFn: () => adapter.getRepairJobs(),
  });
}

export function useForemen(): UseQueryResult<Foreman[], Error> {
  const adapter = useDataAdapter();
  return useQuery({
    queryKey: ["foremen"],
    queryFn: () => adapter.getForemen(),
  });
}

export function useTechnicians(): UseQueryResult<Technician[], Error> {
  const adapter = useDataAdapter();
  return useQuery({
    queryKey: ["technicians"],
    queryFn: () => adapter.getTechnicians(),
  });
}

export function useNotifications(): UseQueryResult<Notification[], Error> {
  const adapter = useDataAdapter();
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => adapter.getNotifications(),
  });
}
