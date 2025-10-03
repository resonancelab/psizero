import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { StandardPage } from '@/components/layout/StandardPage';
import { DynamicForm, FormFieldConfig } from '@/components/ui/DynamicForm';
import { Button } from '@/components/ui/button';
import { Code, ArrowRight, Building, User, Zap } from 'lucide-react';

const step1Schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  company: z.string().optional(),
});

const step2Schema = z.object({
  role: z.string().min(1, "Please select a role"),
});

const step3Schema = z.object({
  useCase: z.string().min(1, "Please select a use case"),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;
type Step3Data = z.infer<typeof step3Schema>;

const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({});
  const navigate = useNavigate();

  const handleNext = async (data: Step1Data | Step2Data | Step3Data) => {
    setFormData(prev => ({ ...prev, ...data }));
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Complete onboarding
      navigate('/dashboard');
    }
  };

  const step1Fields: FormFieldConfig<Step1Data>[] = [
    { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'Enter your first name', required: true },
    { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Enter your last name', required: true },
    { name: 'company', label: 'Company (Optional)', type: 'text', placeholder: 'Enter your company name' },
  ];

  const step2Fields: FormFieldConfig<Step2Data>[] = [
    { name: 'role', label: 'What\'s your role?', type: 'select', options: [
      { value: 'developer', label: 'Developer' },
      { value: 'designer', label: 'Designer' },
      { value: 'product-manager', label: 'Product Manager' },
      { value: 'founder', label: 'Founder/Entrepreneur' },
      { value: 'other', label: 'Other' },
    ]},
  ];

  const step3Fields: FormFieldConfig<Step3Data>[] = [
    { name: 'useCase', label: 'How do you plan to use APIFlow?', type: 'select', options: [
      { value: 'web-app', label: 'Building a web application' },
      { value: 'mobile-app', label: 'Building a mobile application' },
      { value: 'integration', label: 'API integration for existing system' },
      { value: 'prototype', label: 'Prototyping and testing' },
      { value: 'learning', label: 'Learning and exploration' },
    ]},
  ];

  const renderStep = () => {
    switch (step) {
      case 1:
        return <DynamicForm schema={step1Schema} fields={step1Fields} onSubmit={handleNext} submitText="Next" />;
      case 2:
        return <DynamicForm schema={step2Schema} fields={step2Fields} onSubmit={handleNext} submitText="Next" />;
      case 3:
        return <DynamicForm schema={step3Schema} fields={step3Fields} onSubmit={handleNext} submitText="Complete Setup" />;
      default:
        return null;
    }
  };

  return (
    <StandardPage
      title="Welcome to APIFlow!"
      description="Let's get you set up in just a few steps."
    >
      <div className="flex justify-center mt-6 space-x-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full ${
              i <= step ? 'bg-api-secondary' : 'bg-muted'
            }`}
          />
        ))}
      </div>
      <p className="text-sm text-muted-foreground mt-2 text-center">
        Step {step} of 3
      </p>

      <div className="mt-8">
        {renderStep()}
      </div>

      <div className="flex justify-between mt-8">
        {step > 1 && (
          <Button
            variant="outline"
            onClick={() => setStep(step - 1)}
          >
            Back
          </Button>
        )}
      </div>
    </StandardPage>
  );
};

export default Onboarding;