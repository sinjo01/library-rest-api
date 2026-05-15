import { useSyncExternalStore } from 'react';

export type ApiRequestLog = {
  id: string;
  method: string;
  url: string;
  status: number | null;
  statusText: string;
  requestBody: string | null;
  responseBody: string;
  duration: number;
  timestamp: Date;
  ok: boolean;
  error?: string;
};

let logs: ApiRequestLog[] = [];
const listeners = new Set<() => void>();

export const apiLogStore = {
  addLog(log: Omit<ApiRequestLog, 'id'>) {
    const newLog = { ...log, id: Math.random().toString(36).substring(7) };
    logs = [newLog, ...logs];
    listeners.forEach(l => l());
  },
  clear() {
    logs = [];
    listeners.forEach(l => l());
  },
  getSnapshot() {
    return logs;
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
};

export function useApiLogs() {
  return useSyncExternalStore(apiLogStore.subscribe, apiLogStore.getSnapshot);
}
