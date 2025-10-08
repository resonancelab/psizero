export interface OrganizationMember {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: 'owner' | 'admin' | 'member';
  status: 'active' | 'pending' | 'suspended';
  joined_at: string;
  last_active?: string;
}

export interface PendingInvite {
  id: string;
  email: string;
  role: 'admin' | 'member';
  invited_at: string;
  invited_by: string;
  status: 'pending' | 'expired';
}

export interface AccountProfile {
  first_name: string;
  last_name: string;
  company: string;
  title: string;
  bio: string;
  phone: string;
  location: string;
}

export interface AccountStats {
  totalApiCalls: number;
  activeApiKeys: number;
  organizationsCount: number;
  memberSince: string;
  lastLogin: string;
}

export interface OrganizationSettings {
  name: string;
  description: string;
  slug: string;
  is_active: boolean;
}

export interface InviteFormData {
  email: string;
  role: 'admin' | 'member';
}