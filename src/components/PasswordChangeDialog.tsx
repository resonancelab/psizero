import { z } from 'zod';
import { BaseDialog } from '@/components/ui/BaseDialog';
import { useToast } from "@/hooks/use-toast";
import psiZeroApi from "@/lib/api/index";
import { Lock } from 'lucide-react';
import { Input } from './ui/input';
import { Label } from './ui/label';

const passwordChangeSchema = z.object({
  current_password: z.string().min(1, "Current password is required"),
  new_password: z.string().min(12, "Password must be at least 12 characters long"),
  confirm_password: z.string().min(12, "Password must be at least 12 characters long"),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
});

type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>;

interface PasswordChangeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PasswordChangeDialog = ({ open, onOpenChange }: PasswordChangeDialogProps) => {
  const { toast } = useToast();

  const onSubmit = async (data: PasswordChangeFormData) => {
    try {
      const response = await psiZeroApi.client.post('/v1/auth/change-password', {
        current_password: data.current_password,
        new_password: data.new_password,
      });

      if (response.data) {
        toast({
          title: "Password Updated",
          description: "Your password has been changed successfully.",
        });
        onOpenChange(false);
      }
    } catch (error: Error | unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update password';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Change Password"
      description="Enter your current password and choose a new one."
      schema={passwordChangeSchema}
      onSubmit={onSubmit}
      submitText="Update Password"
    >
      {(form) => (
        <>
          <div className="space-y-2">
            <Label htmlFor="current_password">Current Password</Label>
            <Input
              id="current_password"
              type="password"
              {...form.register("current_password")}
              placeholder="Enter current password"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new_password">New Password</Label>
            <Input
              id="new_password"
              type="password"
              {...form.register("new_password")}
              placeholder="Enter new password (min 12 characters)"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm_password">Confirm New Password</Label>
            <Input
              id="confirm_password"
              type="password"
              {...form.register("confirm_password")}
              placeholder="Confirm new password"
              required
            />
          </div>
        </>
      )}
    </BaseDialog>
  );
};

export default PasswordChangeDialog;