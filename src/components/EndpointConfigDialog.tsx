import { useState, useEffect } from "react";
import { z } from 'zod';
import { BaseDialog } from "@/components/ui/BaseDialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { X, Plus } from "lucide-react";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Switch } from "./ui/switch";

const endpointConfigSchema = z.object({
  target_url: z.string().url().optional().or(z.literal('')),
  target_method: z.string().default("GET"),
  requires_auth: z.boolean().default(true),
  auth_type: z.string().default("bearer"),
  auth_header_name: z.string().default("Authorization"),
  timeout_ms: z.number().default(30000),
  rate_limit_per_minute: z.number().default(0),
  cost_per_request: z.number().default(1),
});

type EndpointConfigFormData = z.infer<typeof endpointConfigSchema>;

interface ApiEndpoint {
  id: string;
  method: string;
  path: string;
  title: string;
  description: string;
  target_url?: string;
  target_method?: string;
  requires_auth?: boolean;
  auth_type?: string;
  auth_header_name?: string;
  timeout_ms?: number;
  rate_limit_per_minute?: number;
  cost_per_request?: number;
}

interface ApiConfig {
  config_name: string;
  config_value: string;
  is_encrypted?: boolean;
}

interface EndpointConfigDialogProps {
  endpoint: ApiEndpoint | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

const EndpointConfigDialog = ({ endpoint, isOpen, onClose, onSave }: EndpointConfigDialogProps) => {
  const { toast } = useToast();
  const [customConfigs, setCustomConfigs] = useState<ApiConfig[]>([]);
  const [newConfig, setNewConfig] = useState({ config_name: "", config_value: "", is_encrypted: false });

  useEffect(() => {
    if (endpoint && isOpen) {
      loadCustomConfigs();
    }
  }, [endpoint, isOpen]);

  const loadCustomConfigs = async () => {
    if (!endpoint) return;

    const { data, error } = await supabase
      .from('api_target_configs')
      .select('config_name, config_value, is_encrypted')
      .eq('endpoint_id', endpoint.id);

    if (error) {
      console.error('Error loading configs:', error);
      return;
    }

    setCustomConfigs(data || []);
  };

  const onSubmit = async (data: EndpointConfigFormData) => {
    if (!endpoint) return;

    try {
      const { error: endpointError } = await supabase
        .from('api_endpoints')
        .update(data)
        .eq('id', endpoint.id);

      if (endpointError) throw endpointError;

      await supabase
        .from('api_target_configs')
        .delete()
        .eq('endpoint_id', endpoint.id);

      if (customConfigs.length > 0) {
        const configsToInsert = customConfigs.map(cfg => ({
          endpoint_id: endpoint.id,
          ...cfg,
        }));

        const { error: configError } = await supabase
          .from('api_target_configs')
          .insert(configsToInsert);

        if (configError) throw configError;
      }

      toast({
        title: "Configuration saved",
        description: "Endpoint configuration has been updated successfully.",
      });

      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving config:', error);
      toast({
        title: "Error",
        description: "Failed to save endpoint configuration.",
        variant: "destructive",
      });
    }
  };

  if (!endpoint) return null;

  return (
    <BaseDialog
      open={isOpen}
      onOpenChange={onClose}
      title={`Configure Endpoint: ${endpoint.path}`}
      schema={endpointConfigSchema}
      defaultValues={{
        target_url: endpoint.target_url || "",
        target_method: endpoint.target_method || endpoint.method,
        requires_auth: endpoint.requires_auth ?? true,
        auth_type: endpoint.auth_type || "bearer",
        auth_header_name: endpoint.auth_header_name || "Authorization",
        timeout_ms: endpoint.timeout_ms || 30000,
        rate_limit_per_minute: endpoint.rate_limit_per_minute || 0,
        cost_per_request: endpoint.cost_per_request || 1,
      }}
      onSubmit={onSubmit}
      submitText="Save Configuration"
      size="lg"
    >
      {(form) => (
        <>
          <div className="space-y-4">
            <h3 className="font-semibold">Target Configuration</h3>
            <div>
              <Label htmlFor="target_url">Target URL</Label>
              <Input
                id="target_url"
                {...form.register("target_url")}
                placeholder="https://api.example.com/endpoint"
              />
            </div>
            <div>
              <Label htmlFor="target_method">Target Method</Label>
              <Select onValueChange={(value) => form.setValue("target_method", value)} defaultValue={form.getValues("target_method")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                  <SelectItem value="PATCH">PATCH</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="timeout_ms">Timeout (ms)</Label>
                <Input
                  id="timeout_ms"
                  type="number"
                  {...form.register("timeout_ms")}
                />
              </div>
              <div>
                <Label htmlFor="cost_per_request">Cost per Request</Label>
                <Input
                  id="cost_per_request"
                  type="number"
                  {...form.register("cost_per_request")}
                />
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold">Authentication</h3>
            <div className="flex items-center space-x-2">
              <Switch
                id="requires_auth"
                {...form.register("requires_auth")}
              />
              <Label htmlFor="requires_auth">Requires Authentication</Label>
            </div>
            {form.watch("requires_auth") && (
              <>
                <div>
                  <Label htmlFor="auth_type">Auth Type</Label>
                  <Select onValueChange={(value) => form.setValue("auth_type", value)} defaultValue={form.getValues("auth_type")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bearer">Bearer Token</SelectItem>
                      <SelectItem value="api_key">API Key</SelectItem>
                      <SelectItem value="basic">Basic Auth</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="auth_header_name">Auth Header Name</Label>
                  <Input
                    id="auth_header_name"
                    {...form.register("auth_header_name")}
                  />
                </div>
              </>
            )}
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold">Rate Limiting</h3>
            <div>
              <Label htmlFor="rate_limit_per_minute">Requests per Minute (0 = unlimited)</Label>
              <Input
                id="rate_limit_per_minute"
                type="number"
                {...form.register("rate_limit_per_minute")}
              />
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="font-semibold">Custom Configuration</h3>
            <p className="text-sm text-muted-foreground">
              Add custom headers or API keys needed for the target API. Use "header_" prefix for custom headers.
            </p>
            <div className="space-y-2">
              {customConfigs.map((cfg, index) => (
                <div key={index} className="flex items-center gap-2 p-2 border rounded">
                  <Badge variant="outline">{cfg.config_name}</Badge>
                  <span className="text-sm">
                    {cfg.is_encrypted ? "••••••••" : cfg.config_value}
                  </span>
                  {cfg.is_encrypted && <Badge variant="secondary" className="text-xs">Encrypted</Badge>}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCustomConfigs(customConfigs.filter((_, i) => i !== index))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Config name (e.g., api_key, header_custom)"
                value={newConfig.config_name}
                onChange={(e) => setNewConfig({ ...newConfig, config_name: e.target.value })}
              />
              <Input
                placeholder="Config value"
                type={newConfig.is_encrypted ? "password" : "text"}
                value={newConfig.config_value}
                onChange={(e) => setNewConfig({ ...newConfig, config_value: e.target.value })}
              />
              <div className="flex items-center space-x-2">
                <Input
                  type="checkbox"
                  checked={newConfig.is_encrypted}
                  onChange={(e) => setNewConfig({ ...newConfig, is_encrypted: e.target.checked })}
                />
                <label className="text-xs">Encrypt</label>
              </div>
              <Button onClick={() => {
                if (newConfig.config_name && newConfig.config_value) {
                  setCustomConfigs([...customConfigs, { ...newConfig }]);
                  setNewConfig({ config_name: "", config_value: "", is_encrypted: false });
                }
              }} disabled={!newConfig.config_name || !newConfig.config_value}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </BaseDialog>
  );
};

export default EndpointConfigDialog;