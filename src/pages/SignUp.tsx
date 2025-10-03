import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { StandardPage } from '@/components/layout/StandardPage';
import { DynamicForm, FormFieldConfig } from '@/components/ui/DynamicForm';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Code } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

const signUpSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  confirmPassword: z.string(),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms and conditions",
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignUpFormData = z.infer<typeof signUpSchema>;

const SignUp = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { signUp, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/onboarding');
    }
  }, [user, navigate]);

  const onSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    const { error } = await signUp(data.email, data.password);
    if (!error) {
      navigate('/verify-email');
    }
    setIsLoading(false);
  };

  const fields: FormFieldConfig<SignUpFormData>[] = [
    { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email', required: true },
    { name: 'password', label: 'Password', type: 'password', placeholder: 'Create a password', required: true },
    { name: 'confirmPassword', label: 'Confirm Password', type: 'password', placeholder: 'Confirm your password', required: true },
    { name: 'acceptTerms', label: 'I agree to the Terms of Service and Privacy Policy', type: 'checkbox', required: true },
  ];

  return (
    <StandardPage
      title="Create your account"
      description="Start building amazing applications with our API platform."
    >
      <div className="w-full max-w-md space-y-8">
        <DynamicForm
          schema={signUpSchema}
          fields={fields}
          onSubmit={onSubmit}
          submitText={isLoading ? 'Creating account...' : 'Create Account'}
          loading={isLoading}
        />
        <div className="mt-6 text-center">
          <p className="text-muted-foreground">
            Already have an account?{' '}
            <Link to="/signin" className="text-api-secondary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </StandardPage>
  );
};

export default SignUp;