import { useState, useCallback } from 'react';
import { FormData, ConfigFormData, FormErrors } from '../types';

export const useProblemFormValidation = (initialData: FormData) => {
  const [formData, setFormData] = useState<FormData>(initialData);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.problemName.trim()) {
      newErrors.problemName = 'Problem name is required';
    } else if (formData.problemName.length < 3) {
      newErrors.problemName = 'Problem name must be at least 3 characters';
    }

    if (!formData.problemType) {
      newErrors.problemType = 'Problem type is required';
    }

    if (!formData.problemSize || parseInt(formData.problemSize) <= 0) {
      newErrors.problemSize = 'Problem size must be a positive number';
    } else if (parseInt(formData.problemSize) > 10000) {
      newErrors.problemSize = 'Problem size cannot exceed 10,000';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const reset = useCallback(() => {
    setFormData(initialData);
    setErrors({});
  }, [initialData]);

  return {
    formData,
    setFormData,
    errors,
    setErrors,
    validate,
    reset
  };
};

export const useConfigFormValidation = (initialData: ConfigFormData) => {
  const [formData, setFormData] = useState<ConfigFormData>(initialData);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.configName.trim()) {
      newErrors.configName = 'Configuration name is required';
    } else if (formData.configName.length < 3) {
      newErrors.configName = 'Configuration name must be at least 3 characters';
    }

    if (!formData.algorithm) {
      newErrors.algorithm = 'Algorithm type is required';
    }

    const maxIter = parseInt(formData.maxIterations);
    if (!formData.maxIterations || maxIter <= 0) {
      newErrors.maxIterations = 'Max iterations must be a positive number';
    } else if (maxIter > 100000) {
      newErrors.maxIterations = 'Max iterations cannot exceed 100,000';
    }

    const timeout = parseInt(formData.timeout);
    if (!formData.timeout || timeout <= 0) {
      newErrors.timeout = 'Timeout must be a positive number';
    }

    if (formData.temperature < 0.1 || formData.temperature > 10) {
      newErrors.temperature = 'Temperature must be between 0.1 and 10';
    }

    if (formData.coolingRate < 0.01 || formData.coolingRate > 0.99) {
      newErrors.coolingRate = 'Cooling rate must be between 0.01 and 0.99';
    }

    if (formData.populationSize < 10 || formData.populationSize > 1000) {
      newErrors.populationSize = 'Population size must be between 10 and 1000';
    }

    if (formData.mutationRate < 0.01 || formData.mutationRate > 1) {
      newErrors.mutationRate = 'Mutation rate must be between 0.01 and 1.0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const reset = useCallback(() => {
    setFormData(initialData);
    setErrors({});
  }, [initialData]);

  return {
    formData,
    setFormData,
    errors,
    setErrors,
    validate,
    reset
  };
};