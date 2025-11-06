export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved';
export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface Incident {
  id: string;
  monitorId: string;
  startTime: Date;
  endTime?: Date;
  status: IncidentStatus;
  severity: IncidentSeverity;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateIncidentDto {
  monitorId: string;
  startTime: Date;
  status: IncidentStatus;
  severity: IncidentSeverity;
  description?: string;
}

export interface UpdateIncidentDto extends Partial<CreateIncidentDto> {
  endTime?: Date;
}
