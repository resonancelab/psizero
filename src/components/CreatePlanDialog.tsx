import { useState } from "react";
import { z } from 'zod';
import { BaseDialog } from "@/components/ui/BaseDialog";
import { DynamicForm, FormFieldConfig } from "@/components/ui/DynamicForm";
import { PricingPlan, CreatePricingPlanRequest, UpdatePricingPlanRequest } from "@/hooks/usePricingPlans";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { X, Plus } from "lucide-react";

const planSchema = z.object({
  name: z.string().min(1, "Plan name is required"),
  description: z.string().optional(),
  price_monthly: z.number().min(0),
  price_yearly: z.number().min(0),
  currency: z.string().default('USD'),
  is_active: z.boolean().default(true),
  limits: z.object({
    monthly_requests: z.number().optional(),
    rate_limit_rpm: z.number().optional(),
  }).optional(),
});

type PlanFormData = z.infer<typeof planSchema>;

interface CreatePlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreatePlan: (planData: CreatePricingPlanRequest) => Promise<void>;
  onUpdatePlan: (id: string, planData: UpdatePricingPlanRequest) => Promise<void>;
  editingPlan?: PricingPlan | null;
}

const CreatePlanDialog = ({ open, onOpenChange, onCreatePlan, onUpdatePlan, editingPlan }: CreatePlanDialogProps) => {
  const [features, setFeatures] = useState<string[]>(editingPlan?.features || []);
  const [newFeature, setNewFeature] = useState("");

  const onSubmit = async (data: PlanFormData) => {
    try {
      const planData = { ...data, features, name: data.name || '' };
      if (editingPlan) {
        await onUpdatePlan(editingPlan.id, planData);
      } else {
        await onCreatePlan(planData as CreatePricingPlanRequest);
      }
      
      toast.success(editingPlan ? "Plan updated successfully!" : "Plan created successfully!");
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving plan:', error);
      toast.error("Failed to save plan");
    }
  };

  const fields: FormFieldConfig<PlanFormData>[] = [
    { name: 'name', label: 'Plan Name', type: 'text', placeholder: 'e.g., Pro', required: true },
    { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Brief description of the plan' },
    { name: 'price_monthly', label: 'Monthly Price', type: 'number', placeholder: 'e.g., 49' },
    { name: 'price_yearly', label: 'Yearly Price', type: 'number', placeholder: 'e.g., 490' },
    { name: 'currency', label: 'Currency', type: 'text', placeholder: 'e.g., USD' },
    { name: 'is_active', label: 'Active', type: 'switch' },
  ];

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editingPlan ? "Edit Subscription Plan" : "Create New Subscription Plan"}
      schema={planSchema}
      defaultValues={{
        name: editingPlan?.name || "",
        description: editingPlan?.description || "",
        price_monthly: editingPlan?.price_monthly || 0,
        price_yearly: editingPlan?.price_yearly || 0,
        currency: editingPlan?.currency || 'USD',
        is_active: editingPlan?.is_active ?? true,
        limits: editingPlan?.limits || {},
      }}
      onSubmit={onSubmit}
      submitText={editingPlan ? "Update Plan" : "Create Plan"}
      size="lg"
    >
      {(form) => (
        <>
          <DynamicForm
            schema={planSchema}
            fields={fields}
            defaultValues={form.getValues()}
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
          <div className="space-y-2">
            <label className="text-sm font-medium">Features</label>
            <div className="flex space-x-2">
              <Input
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                placeholder="Add a feature..."
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newFeature.trim() && !features.includes(newFeature.trim())) {
                      setFeatures([...features, newFeature.trim()]);
                      setNewFeature("");
                    }
                  }
                }}
              />
              <Button type="button" onClick={() => {
                if (newFeature.trim() && !features.includes(newFeature.trim())) {
                  setFeatures([...features, newFeature.trim()]);
                  setNewFeature("");
                }
              }} size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {features.map((feature, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {feature}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setFeatures(features.filter((_, i) => i !== index))}
                  />
                </Badge>
              ))}
            </div>
          </div>
        </>
      )}
    </BaseDialog>
  );
};

export default CreatePlanDialog;