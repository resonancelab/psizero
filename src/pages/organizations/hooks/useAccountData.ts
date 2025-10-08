import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import psiZeroApi from '@/lib/api';
import { AccountProfile, AccountStats } from '../types';

interface UseAccountDataProps {
  organizationsCount: number;
  userCreatedAt?: string;
}

export const useAccountData = ({ organizationsCount, userCreatedAt }: UseAccountDataProps) => {
  const { toast } = useToast();
  const [accountProfile, setAccountProfile] = useState<AccountProfile>({
    first_name: '',
    last_name: '',
    company: '',
    title: '',
    bio: '',
    phone: '',
    location: ''
  });

  const [accountStats, setAccountStats] = useState<AccountStats>({
    totalApiCalls: 0,
    activeApiKeys: 0,
    organizationsCount: 0,
    memberSince: '',
    lastLogin: ''
  });

  const [isLoading, setIsLoading] = useState(true);

  const loadAccountData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Load account profile
      const profileResponse = await psiZeroApi.client.get('/user/profile');
      if (!profileResponse.error && profileResponse.data) {
        setAccountProfile(profileResponse.data as AccountProfile);
      } else if (profileResponse.status === 404) {
        console.log('User profile endpoint not available, using fallback data');
        setAccountProfile({
          first_name: '',
          last_name: '',
          company: '',
          title: '',
          bio: '',
          phone: '',
          location: ''
        });
      }

      // Load account stats
      const statsResponse = await psiZeroApi.client.get('/user/stats');
      if (!statsResponse.error && statsResponse.data) {
        setAccountStats(statsResponse.data as AccountStats);
      } else if (statsResponse.status === 404) {
        console.log('User stats endpoint not available, using fallback data');
        setAccountStats({
          totalApiCalls: 0,
          activeApiKeys: 0,
          organizationsCount,
          memberSince: userCreatedAt || new Date().toISOString(),
          lastLogin: new Date().toISOString()
        });
      }
    } catch (error) {
      console.log('Account endpoints not available, using fallback data');
      setAccountProfile({
        first_name: '',
        last_name: '',
        company: '',
        title: '',
        bio: '',
        phone: '',
        location: ''
      });
      setAccountStats({
        totalApiCalls: 0,
        activeApiKeys: 0,
        organizationsCount,
        memberSince: userCreatedAt || new Date().toISOString(),
        lastLogin: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  }, [organizationsCount, userCreatedAt]);

  const saveAccountProfile = async (profile: AccountProfile) => {
    try {
      const response = await psiZeroApi.client.put('/user/profile', profile);

      if (response.error) {
        throw new Error(response.error);
      }

      setAccountProfile(profile);
      toast({
        title: "Profile Updated",
        description: "Your account profile has been saved successfully",
      });
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update account profile";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  return {
    accountProfile,
    setAccountProfile,
    accountStats,
    isLoading,
    saveAccountProfile,
    reloadAccountData: loadAccountData
  };
};