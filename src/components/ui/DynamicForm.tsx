/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { ReactNode } from 'react';
import { z } from 'zod';
import { DeepPartial, useForm, FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useAsyncState } from '@/hooks/useAsyncState';
import { cn } from '@/lib/utils';

export type FieldType = 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'switch' | 'checkbox' | 'tags';

export interface FormFieldConfig<T> {
  name: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  options?: Array<{
    value: string;
    label: string;
    disabled?: boolean;
  }>;
  validation?: z.ZodType<unknown>;
  defaultValue?: unknown;
  className?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render?: (field: { field: any; value: any; onChange: (value: any) => void }) => ReactNode;
}

export interface DynamicFormProps<T extends FieldValues> {
  // Form configuration
  schema: z.ZodSchema<T>;
  defaultValues?: DeepPartial<T>;
  fields: FormFieldConfig<T>[];
  
  // Actions
  onSubmit: (data: T) => Promise<void>;
  onCancel?: () => void;
  
  // Layout
  title?: string;
  description?: string;
  submitText?: string;
  cancelText?: string;
  loading?: boolean;
  disabled?: boolean;
  
  // Customization
  className?: string;
  submitClassName?: string;
  layout?: 'vertical' | 'horizontal' | 'grid';
  gridColumns?: number;
}

export function DynamicForm<T extends FieldValues>({
  schema,
  defaultValues,
  fields,
  onSubmit,
  onCancel,
  title,
  description,
  submitText = 'Save',
  cancelText = 'Cancel',
  loading: externalLoading = false,
  disabled = false,
  className,
  submitClassName,
  layout = 'vertical',
  gridColumns = 1,
}: DynamicFormProps<T>) {
  const form = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as any,
  });

  const [submitState, submitActions] = useAsyncState();

  const handleSubmit = async (data: T) => {
    await submitActions.execute(async () => {
      await onSubmit(data);
      form.reset();
    });
  };

  const handleCancel = () => {
    form.reset();
    if (onCancel) {
      onCancel();
    }
  };

  const isLoading = externalLoading || submitState.loading;
  const isDisabled = disabled || isLoading;

  const layoutClasses = {
    vertical: 'space-y-6',
    horizontal: 'grid grid-cols-2 gap-6',
    grid: `grid grid-cols-${gridColumns} gap-6`,
  };

  const renderField = (fieldConfig: FormFieldConfig<T>, index: number) => {
    const fieldName = fieldConfig.name;
    const field = form.register(fieldName as any);

    if (fieldConfig.render) {
      return fieldConfig.render({
        field,
        value: form.watch(fieldName as any),
        onChange: (value: unknown) => form.setValue(fieldName as any, value as any),
      });
    }

    return (
      <FormField
        key={fieldName}
        control={form.control as any}
        name={fieldName as any}
        render={({ field }) => (
          <FormItem className={cn(
            'space-y-2',
            layout === 'horizontal' && 'space-y-1',
            fieldConfig.className
          )}>
            <FormLabel className={fieldConfig.required ? 'after:content-["*"] after:ml-0.5 after:text-destructive' : ''}>
              {fieldConfig.label}
              {fieldConfig.description && (
                <p className="text-xs text-muted-foreground mt-1">
                  {fieldConfig.description}
                </p>
              )}
            </FormLabel>
            <FormControl>
              {fieldConfig.type === 'text' || fieldConfig.type === 'email' || fieldConfig.type === 'password' || fieldConfig.type === 'number' ? (
                <Input
                  {...field}
                  value={field.value ?? ''}
                  type={fieldConfig.type}
                  placeholder={fieldConfig.placeholder}
                  disabled={fieldConfig.disabled || isDisabled}
                />
              ) : fieldConfig.type === 'textarea' ? (
                <Textarea
                  {...field}
                  value={field.value ?? ''}
                  placeholder={fieldConfig.placeholder}
                  disabled={fieldConfig.disabled || isDisabled}
                />
              ) : fieldConfig.type === 'select' ? (
                <Select onValueChange={field.onChange} defaultValue={field.value as string}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={fieldConfig.placeholder} />
                    </SelectTrigger>
                    <SelectContent>
                      {fieldConfig.options?.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          disabled={option.disabled}
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </FormControl>
                </Select>
              ) : fieldConfig.type === 'switch' ? (
                <Switch
                  checked={field.value as boolean}
                  onCheckedChange={field.onChange}
                  disabled={fieldConfig.disabled || isDisabled}
                />
              ) : fieldConfig.type === 'checkbox' ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    {...field}
                    disabled={fieldConfig.disabled || isDisabled}
                  />
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    {fieldConfig.label}
                  </label>
                </div>
              ) : fieldConfig.type === 'tags' ? (
                <div className="flex flex-wrap gap-2">
                  <Input
                    {...field}
                    value={field.value ?? ''}
                    placeholder="Add tags separated by commas..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        const value = ((field.value as string) || '') + ',';
                        field.onChange(value);
                      }
                    }}
                    disabled={fieldConfig.disabled || isDisabled}
                  />
                  {((field.value as string) || '').split(',').filter(tag => tag.trim()).map((tag, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      {tag.trim()}
                      <button
                        type="button"
                        onClick={() => {
                          const newValue = (field.value as string)
                            .split(',')
                            .filter(t => t.trim() !== tag.trim())
                            .join(',');
                          field.onChange(newValue);
                        }}
                        className="ml-1 text-xs hover:bg-destructive"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : null}
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    );
  };

  return (
    <div className={cn('space-y-6', className)}>
      {title && (
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">{title}</h2>
          {description && (
            <p className="text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <div className={cn(layoutClasses[layout])}>
            {fields.map((fieldConfig, index) => renderField(fieldConfig, index))}
          </div>
          
          {submitState.error && (
            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
              {submitState.error}
            </div>
          )}
          
          <div className="flex justify-end space-x-3">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isDisabled}
              >
                {cancelText}
              </Button>
            )}
            <Button
              type="submit"
              disabled={isDisabled}
              className={submitClassName}
            >
              {isLoading && (
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
              )}
              {submitText}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

// Convenience components for common form patterns

export interface SimpleFormProps<T extends FieldValues> {
  title: string;
  fields: FormFieldConfig<T>[];
  onSubmit: (data: T) => Promise<void>;
  submitText?: string;
  cancelText?: string;
  onCancel?: () => void;
  schema: z.ZodSchema<T>;
  defaultValues?: DeepPartial<T>;
}

/**
 * Simple form wrapper for basic forms
 */
export function SimpleForm<T extends FieldValues>({
  title,
  fields,
  onSubmit,
  submitText,
  cancelText,
  onCancel,
  schema,
  defaultValues,
}: SimpleFormProps<T>) {
  return (
    <DynamicForm
      title={title}
      fields={fields}
      onSubmit={onSubmit}
      onCancel={onCancel}
      submitText={submitText}
      cancelText={cancelText}
      schema={schema}
      defaultValues={defaultValues}
    />
  );
}

export default DynamicForm;