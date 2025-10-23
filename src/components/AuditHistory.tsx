export interface AuditRecord {
  id: string;
  timestamp: Date;
  staffName: string;
  action: string;
  data: any;
}

export const AuditHistory = () => {
  return <div>Audit History Component</div>;
};
