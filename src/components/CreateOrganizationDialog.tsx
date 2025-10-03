import { useState } from "react";
import { z } from 'zod';
import { BaseDialog } from "@/components/ui/BaseDialog";
import { useOrganizationContext } from "@/contexts/OrganizationContext";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";

const organizationSchema = z.object({
  name: z.string().min(1, 'Organization name is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  description: z.string().optional(),
});

type OrganizationFormData = z.infer<typeof organizationSchema>;

interface CreateOrganizationDialogProps {
  children?: React.ReactNode;
}

export function CreateOrganizationDialog({ children }: CreateOrganizationDialogProps) {
  const [open, setOpen] = useState(false);
  const { createOrganization } = useOrganizationContext();

  const onSubmit = async (data: OrganizationFormData) => {
    const result = await createOrganization(data.name, data.slug, data.description);
    if (result.success) {
      setOpen(false);
    }
  };

  return (
    <BaseDialog
      open={open}
      onOpenChange={setOpen}
      title="Create Organization"
      trigger={children || (
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Organization
        </Button>
      )}
      schema={organizationSchema}
      onSubmit={onSubmit}
      submitText="Create Organization"
    >
      {(form) => (
        <>
          <div className="space-y-2">
            <Label htmlFor="name">Organization Name</Label>
            <Input
              id="name"
              {...form.register("name")}
              placeholder="Acme Inc."
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              {...form.register("slug")}
              placeholder="acme-inc"
              pattern="[a-z0-9-]+"
              required
            />
            <p className="text-sm text-muted-foreground">
              Used in URLs and API endpoints
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              {...form.register("description")}
              placeholder="Brief description of your organization..."
              rows={3}
            />
          </div>
        </>
      )}
    </BaseDialog>
  );
}