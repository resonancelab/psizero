import React, { ReactNode, useState, useEffect } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { useAsyncState } from '@/hooks/useAsyncState';

export interface BaseDialogProps<T extends Record<string, unknown>> {
  // Dialog state
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  
  // Content
  title: string;
  description?: string;
  trigger?: ReactNode;
  
  // Form configuration
  schema: z.ZodSchema<T>;
  defaultValues?: Partial<T>;
  
  // Form fields renderer
  children: (form: ReturnType<typeof useForm<T>>) => ReactNode;
  
  // Actions
  onSubmit: (data: T) => Promise<void>;
  onCancel?: () => void;
  
  // Customization
  submitText?: string;
  cancelText?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  
  // State
  loading?: boolean;
  disabled?: boolean;
}

/**
 * Base dialog component that consolidates all dialog patterns
 * Replaces: CreateApiKeyDialog, CreateBlogPostDialog, CreateOrganizationDialog,
 * CreatePlanDialog, CreateTutorialDialog, PasswordChangeDialog, etc.
 */
export function BaseDialog<T extends Record<string, unknown>>({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  title,
  description,
  trigger,
  schema,
  defaultValues,
  children,
  onSubmit,
  onCancel,
  submitText = 'Save',
  cancelText = 'Cancel',
  size = 'md',
  loading: externalLoading = false,
  disabled = false,
}: BaseDialogProps<T>) {
  // Internal state for uncontrolled mode
  const [internalOpen, setInternalOpen] = useState(false);
  
  // Use controlled or uncontrolled state
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = controlledOnOpenChange || setInternalOpen;
  
  // Form state
  const form = useForm<T>({
    resolver: zodResolver(schema),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    defaultValues: defaultValues as any,
  });
  
  // Submission state
  const [submitState, submitActions] = useAsyncState();

  useEffect(() => {
    console.log('[BaseDialog] useEffect triggered', { open, defaultValues });
    if (open && defaultValues) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      form.reset(defaultValues as any);
    }
  }, [open, defaultValues, form.reset]);
  
  // Handle form submission
  const handleSubmit = async (data: T) => {
    await submitActions.execute(async () => {
      await onSubmit(data);
      form.reset();
      setOpen(false);
    });
  };
  
  // Handle dialog close
  const handleClose = () => {
    if (onCancel) {
      onCancel();
    }
    form.reset();
    setOpen(false);
  };
  
  // Handle open change
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      handleClose();
    } else {
      setOpen(newOpen);
    }
  };
  
  // Size class mapping
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };
  
  const isLoading = externalLoading || submitState.loading;
  const isDisabled = disabled || isLoading;
  
  const dialogContent = (
    <DialogContent className={`${sizeClasses[size]} max-h-[90vh] overflow-y-auto`}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        {description && (
          <DialogDescription>{description}</DialogDescription>
        )}
      </DialogHeader>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {children(form)}
          
          {submitState.error && (
            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
              {submitState.error}
            </div>
          )}
          
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              {cancelText}
            </Button>
            <Button
              type="submit"
              disabled={isDisabled}
            >
              {isLoading && (
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
              )}
              {submitText}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
  
  // Render with or without trigger
  if (trigger) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
        {dialogContent}
      </Dialog>
    );
  }
  
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {dialogContent}
    </Dialog>
  );
}

// Convenience wrapper for simple dialogs
export interface SimpleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'destructive';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

/**
 * Simple dialog for confirmations and basic content
 * Replaces: ConfirmDialog and similar simple dialogs
 */
export function SimpleDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
  size = 'md',
}: SimpleDialogProps) {
  const [submitState, submitActions] = useAsyncState();
  
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };
  
  const handleConfirm = async () => {
    if (onConfirm) {
      await submitActions.execute(async () => {
        await onConfirm();
        onOpenChange(false);
      });
    } else {
      onOpenChange(false);
    }
  };
  
  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onOpenChange(false);
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${sizeClasses[size]}`}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>
        
        <div className="py-4">
          {children}
        </div>
        
        {submitState.error && (
          <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
            {submitState.error}
          </div>
        )}
        
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={submitState.loading}
          >
            {cancelText}
          </Button>
          {onConfirm && (
            <Button
              type="button"
              variant={variant}
              onClick={handleConfirm}
              disabled={submitState.loading}
            >
              {submitState.loading && (
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
              )}
              {confirmText}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default BaseDialog;