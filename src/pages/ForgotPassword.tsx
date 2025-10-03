import { useState } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { StandardPage } from '@/components/layout/StandardPage';
import { DynamicForm, FormFieldConfig } from '@/components/ui/DynamicForm';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Code, ArrowLeft } from 'lucide-react';

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState('');
  const { resetPassword } = useAuth();

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    const { error } = await resetPassword(data.email);
    if (!error) {
      setEmail(data.email);
      setEmailSent(true);
    }
    setIsLoading(false);
  };

  if (emailSent) {
    return (
      <StandardPage title="Check your email" description={`We've sent a password reset link to ${email}`}>
        <div className="text-center space-y-4">
          <div className="mx-auto w-12 h-12 bg-api-secondary/10 rounded-full flex items-center justify-center">
            <Code className="h-6 w-6 text-api-secondary" />
          </div>
          <p className="text-muted-foreground">
            Click the link in the email to reset your password. If you don't see it, check your spam folder.
          </p>
          <div className="pt-4">
            <Link to="/signin">
              <Button variant="outline" className="w-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>
      </StandardPage>
    );
  }

  const fields: FormFieldConfig<ForgotPasswordFormData>[] = [
    { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email', required: true },
  ];

  return (
    <StandardPage
      title="Reset your password"
      description="Enter your email and we'll send you a reset link."
    >
      <DynamicForm
        schema={forgotPasswordSchema}
        fields={fields}
        onSubmit={onSubmit}
        submitText={isLoading ? 'Sending...' : 'Send Reset Link'}
        loading={isLoading}
      />
      <div className="mt-6 text-center">
        <Link to="/signin" className="text-api-secondary hover:underline inline-flex items-center">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Sign In
        </Link>
      </div>
    </StandardPage>
  );
};

export default ForgotPassword;