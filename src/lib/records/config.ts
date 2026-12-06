export type Field = { key: string; type: 'text' | 'area' | 'date' | 'money' | 'email' | 'select' | 'campaign' | 'assignee'; options?: string[] };
const f = (type: Field['type'], ...keys: string[]): Field[] => keys.map((key) => ({ key, type }));
const select = (key: string, ...options: string[]): Field => ({ key, type: 'select', options });

export const KINDS = {
  campaigns: { title: 'Campaigns', due: 'end_date', closed: ['completed'], fields: [
    select('status', 'planned', 'active', 'paused', 'completed'), ...f('area', 'objective', 'description', 'channels', 'kpis'),
    ...f('money', 'budget', 'spend'), ...f('date', 'start_date', 'end_date')] },
  tasks: { title: 'Tasks', due: 'due_date', closed: ['done'], fields: [
    select('status', 'todo', 'in_progress', 'done'), select('priority', 'medium', 'low', 'high'),
    ...f('date', 'due_date'), ...f('campaign', 'campaign_id'), ...f('assignee', 'assignee_id'), ...f('area', 'description')] },
  leads: { title: 'Leads', due: 'follow_up_date', closed: ['won', 'lost'], fields: [
    select('status', 'new', 'contacted', 'qualified', 'won', 'lost'), ...f('email', 'email'), ...f('text', 'phone', 'source'),
    ...f('date', 'follow_up_date'), ...f('campaign', 'campaign_id'), ...f('area', 'notes')] },
};
export type Kind = keyof typeof KINDS;
export const isKind = (k: string): k is Kind => Object.hasOwn(KINDS, k);
