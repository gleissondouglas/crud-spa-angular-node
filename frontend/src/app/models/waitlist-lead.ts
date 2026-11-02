export interface WaitlistLead {
  id?: number;
  name: string;
  email: string;
  platform: 'ios' | 'android' | 'ambos';
  city?: string;
  status?: 'pendente' | 'convidado' | 'beta_ativo';
  notes?: string;
  created_at?: string;
}
