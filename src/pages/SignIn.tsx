import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { FormPage } from '@/components/layout/StandardPage';
import { DynamicForm, FormFieldConfig } from '@/components/ui/DynamicForm';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Code } from 'lucide-react';

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type SignInFormData = z.infer<typeof signInSchema>;

const SignIn = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const onSubmit = async (data: SignInFormData) => {
    setIsLoading(true);
    const { error } = await signIn(data.email, data.password);
    if (!error) {
      navigate('/dashboard');
    }
    setIsLoading(false);
  };

  const fields: FormFieldConfig<SignInFormData>[] = [
    { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email', required: true },
    { name: 'password', label: 'Password', type: 'password', placeholder: 'Enter your password', required: true },
  ];

  return (
    <FormPage
      formWidth="sm"
      headerClassName="text-center"
    >
      <div className="space-y-8">
        <div className="text-center space-y-2 mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Sign in to your account
          </h1>
          <p className="text-lg text-muted-foreground">
            Welcome back! Please enter your details.
          </p>
        </div>
        
        <DynamicForm
          schema={signInSchema}
          fields={fields}
          onSubmit={onSubmit}
          submitText={isLoading ? 'Signing in...' : 'Sign In'}
          loading={isLoading}
        />
        <div className="mt-6 text-center">
          <p className="text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/signup" className="text-api-secondary hover:underline font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </FormPage>
  );
};

export default SignIn;