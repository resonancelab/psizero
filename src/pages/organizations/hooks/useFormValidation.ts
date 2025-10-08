import { useState } from 'react';
import { InviteFormData, OrganizationSettings, AccountProfile } from '../types';

interface FormErrors {
  [key: string]: string;
}

export const useInviteFormValidation = () => {
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (formData: InviteFormData): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email address is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }

    if (!['admin', 'member'].includes(formData.role)) {
      newErrors.role = 'Please select a valid role';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearErrors = () => setErrors({});

  return { errors, validate, clearErrors };
};

export const useOrganizationSettingsValidation = () => {
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (settings: OrganizationSettings): boolean => {
    const newErrors: FormErrors = {};

    if (!settings.name || settings.name.trim().length === 0) {
      newErrors.name = 'Organization name is required';
    } else if (settings.name.length > 100) {
      newErrors.name = 'Organization name must be 100 characters or less';
    }

    if (!settings.slug || settings.slug.trim().length === 0) {
      newErrors.slug = 'Organization slug is required';
    } else {
      const slugRegex = /^[a-z0-9-]+$/;
      if (!slugRegex.test(settings.slug)) {
        newErrors.slug = 'Slug must contain only lowercase letters, numbers, and hyphens';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearErrors = () => setErrors({});

  return { errors, validate, clearErrors };
};

export const useAccountProfileValidation = () => {
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (profile: AccountProfile): boolean => {
    const newErrors: FormErrors = {};

    if (profile.first_name && profile.first_name.length > 50) {
      newErrors.first_name = 'First name must be 50 characters or less';
    }

    if (profile.last_name && profile.last_name.length > 50) {
      newErrors.last_name = 'Last name must be 50 characters or less';
    }

    if (profile.company && profile.company.length > 100) {
      newErrors.company = 'Company name must be 100 characters or less';
    }

    if (profile.title && profile.title.length > 100) {
      newErrors.title = 'Job title must be 100 characters or less';
    }

    if (profile.bio && profile.bio.length > 500) {
      newErrors.bio = 'Bio must be 500 characters or less';
    }

    if (profile.phone && profile.phone.length > 20) {
      newErrors.phone = 'Phone number must be 20 characters or less';
    }

    if (profile.location && profile.location.length > 100) {
      newErrors.location = 'Location must be 100 characters or less';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearErrors = () => setErrors({});

  return { errors, validate, clearErrors };
};