import { useState } from 'react';
import { z } from 'zod';
import { BaseDialog } from "@/components/ui/BaseDialog";
import { DynamicForm, FormFieldConfig } from "@/components/ui/DynamicForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";

const createModelSchema = z.object({
  modelName: z.string().min(1, "Model name is required"),
  baseModel: z.string().min(1, "Base model is required"),
  modelDesc: z.string().optional(),
  maxTokens: z.number().optional(),
  temperature: z.number().min(0).max(2).optional(),
  primeBasisIntegration: z.boolean().optional(),
  quantumEnhancement: z.boolean().optional(),
});

type CreateModelFormData = z.infer<typeof createModelSchema>;

interface CreateModelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateModel: (data: CreateModelFormData) => Promise<void>;
}

export const CreateModelDialog = ({ 
  open, 
  onOpenChange, 
  onCreateModel 
}: CreateModelDialogProps) => {
  const [temperature, setTemperature] = useState([0.7]);

  const onSubmit = async (data: CreateModelFormData) => {
    await onCreateModel({ ...data, temperature: temperature[0] });
  };

  const fields: FormFieldConfig<CreateModelFormData>[] = [
    { name: 'modelName', label: 'Model Name', type: 'text', placeholder: 'Enter model name' },
    { name: 'baseModel', label: 'Base Model', type: 'select', options: [
      { value: 'gpt-4', label: 'GPT-4' },
      { value: 'claude-3', label: 'Claude-3' },
      { value: 'llama-2', label: 'Llama-2' },
      { value: 'mistral', label: 'Mistral-7B' },
      { value: 'custom', label: 'Custom' },
    ]},
    { name: 'modelDesc', label: 'Description', type: 'textarea', placeholder: "Describe the model's purpose" },
    { name: 'maxTokens', label: 'Max Tokens', type: 'number', placeholder: '4096' },
    { name: 'temperature', label: 'Temperature', type: 'number', placeholder: '0.7' },
    { name: 'primeBasisIntegration', label: 'Prime Basis Integration', type: 'switch' },
    { name: 'quantumEnhancement', label: 'Quantum Enhancement', type: 'switch' },
  ];

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Create Language Model"
      description="Set up a new language model for fine-tuning and deployment"
      schema={createModelSchema}
      onSubmit={onSubmit}
      submitText="Create Model"
    >
      {(form) => (
        <DynamicForm
          schema={createModelSchema}
          fields={fields}
          onSubmit={form.handleSubmit(onSubmit)}
          onCancel={() => onOpenChange(false)}
        >
          {(form) => (
            <>
              {fields.map(field => (
                <div key={field.name}>
                  {/* This is a bit of a hack, but it works for now */}
                </div>
              ))}
            </>
          )}
        </DynamicForm>
      )}
    </BaseDialog>
  );
};