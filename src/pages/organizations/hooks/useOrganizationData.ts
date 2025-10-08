import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import psiZeroApi from '@/lib/api';
import { OrganizationMember, PendingInvite, OrganizationSettings } from '../types';
import { Organization } from '@/hooks/useOrganizations';

interface UseOrganizationDataProps {
  currentOrganization: Organization | null;
  userEmail?: string;
}

export const useOrganizationData = ({ currentOrganization, userEmail }: UseOrganizationDataProps) => {
  const { toast } = useToast();
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);

  const loadMembers = useCallback(async () => {
    if (!currentOrganization) return;
    
    setMembersLoading(true);
    try {
      const response = await psiZeroApi.client.get(`/organizations/${currentOrganization.id}/members`);
      if (!response.error && response.data) {
        const membersData = Array.isArray(response.data) ? response.data : [response.data];
        setMembers(membersData as OrganizationMember[]);
      } else if (response.status === 404) {
        console.log('Members endpoint not available, using fallback data');
        setMembers([
          {
            id: 'user-1',
            email: userEmail || 'you@example.com',
            first_name: 'You',
            last_name: '',
            role: 'owner',
            status: 'active',
            joined_at: new Date().toISOString()
          }
        ]);
      }
    } catch (error) {
      console.log('Members endpoint not available, using fallback data');
      setMembers([
        {
          id: 'user-1',
          email: userEmail || 'you@example.com',
          first_name: 'You',
          last_name: '',
          role: 'owner',
          status: 'active',
          joined_at: new Date().toISOString()
        }
      ]);
    } finally {
      setMembersLoading(false);
    }
  }, [currentOrganization, userEmail]);

  const loadPendingInvites = useCallback(async () => {
    if (!currentOrganization) return;
    
    try {
      const response = await psiZeroApi.client.get(`/organizations/${currentOrganization.id}/invites`);
      if (!response.error && response.data) {
        const invitesData = Array.isArray(response.data) ? response.data : [];
        setPendingInvites(invitesData as PendingInvite[]);
      } else if (response.status === 404) {
        console.log('Invites endpoint not available, using empty array');
        setPendingInvites([]);
      }
    } catch (error) {
      console.log('Invites endpoint not available, using empty array');
      setPendingInvites([]);
    }
  }, [currentOrganization]);

  const inviteUser = async (email: string, role: 'admin' | 'member') => {
    if (!currentOrganization) return;

    try {
      const response = await psiZeroApi.client.post(`/organizations/${currentOrganization.id}/invites`, {
        email,
        role
      });

      if (response.error) {
        throw new Error(response.error);
      }

      toast({
        title: "Invitation Sent",
        description: `Invitation sent to ${email}`,
      });

      await loadPendingInvites();
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "User invitation functionality will be available soon";
      toast({
        title: "Invitation Failed",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  };

  const updateMemberRole = async (memberId: string, newRole: string) => {
    if (!currentOrganization) return;

    try {
      const response = await psiZeroApi.client.put(`/organizations/${currentOrganization.id}/members/${memberId}`, {
        role: newRole
      });

      if (response.error) {
        throw new Error(response.error);
      }

      toast({
        title: "Role Updated",
        description: "Member role has been updated successfully",
      });

      await loadMembers();
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update member role";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  };

  const removeMember = async (memberId: string) => {
    if (!currentOrganization) return;

    try {
      const response = await psiZeroApi.client.delete(`/organizations/${currentOrganization.id}/members/${memberId}`);

      if (response.error) {
        throw new Error(response.error);
      }

      toast({
        title: "Member Removed",
        description: "Member has been removed from the organization",
      });

      await loadMembers();
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to remove member";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  };

  const updateOrganization = async (settings: OrganizationSettings) => {
    if (!currentOrganization) return;

    try {
      const response = await psiZeroApi.client.put(`/organizations/${currentOrganization.id}`, settings);

      if (response.error) {
        throw new Error(response.error);
      }

      toast({
        title: "Organization Updated",
        description: "Organization settings have been saved",
      });

      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update organization";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    if (currentOrganization) {
      loadMembers();
      loadPendingInvites();
    }
  }, [currentOrganization?.id,currentOrganization,loadMembers,loadPendingInvites]);

  return {
    members,
    pendingInvites,
    membersLoading,
    loadMembers,
    loadPendingInvites,
    inviteUser,
    updateMemberRole,
    removeMember,
    updateOrganization
  };
};