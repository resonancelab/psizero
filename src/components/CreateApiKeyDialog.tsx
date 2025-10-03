import { useState } from "react";
import { z } from 'zod';
import { BaseDialog } from "@/components/ui/BaseDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy, Key, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./ui/button";

interface CreateApiKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateKey: (name: string) => Promise<string | null>;
}

const schema = z.object({
  name: z.string().min(1, "Please enter a name for your API key"),
});

type FormData = z.infer<typeof schema>;

const CreateApiKeyDialog = ({ open, onOpenChange, onCreateKey }: CreateApiKeyDialogProps) => {
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmit = async (data: FormData) => {
    const newKey = await onCreateKey(data.name);
    if (newKey) {
      setCreatedKey(newKey);
    }
  };

  const handleCopy = () => {
    if (createdKey) {
      navigator.clipboard.writeText(createdKey);
      toast({
        title: "Copied!",
        description: "API key copied to clipboard",
      });
    }
  };

  const handleClose = () => {
    setCreatedKey(null);
    onOpenChange(false);
  };

  if (createdKey) {
    return (
      <BaseDialog
        open={open}
        onOpenChange={handleClose}
        title="API Key Created"
        description="Your API key has been created! Make sure to copy it now as you won't be able to see it again."
        schema={z.object({})}
        onSubmit={async () => {}}
        submitText="I've saved my API key"
        onCancel={handleClose}
      >
        {() => (
          <div className="space-y-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                This is the only time you'll be able to see your API key. Make sure to save it in a secure location.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label>Your new API key</Label>
              <div className="flex items-center gap-2">
                <Input
                  value={createdKey}
                  readOnly
                  className="font-mono text-sm bg-api-code-bg text-api-code-text border-api-code-bg"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </BaseDialog>
    );
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Create New API Key"
      description="Create a new API key to access our services. Give it a descriptive name to help you identify it later."
      schema={schema}
      onSubmit={handleSubmit}
      submitText="Create API Key"
    >
      {(form) => (
        <div className="space-y-2">
          <Label htmlFor="name">API Key Name</Label>
          <Input
            id="name"
            {...form.register("name")}
            placeholder="e.g., Production Key, Development Key"
          />
        </div>
      )}
    </BaseDialog>
  );
};

export default CreateApiKeyDialog;