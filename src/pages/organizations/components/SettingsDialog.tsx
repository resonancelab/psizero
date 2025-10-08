import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OrganizationSettings } from '../types';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: OrganizationSettings;
  errors: { [key: string]: string };
  onSettingsChange: (field: keyof OrganizationSettings, value: string | boolean) => void;
  onSubmit: () => void;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({
  open,
  onOpenChange,
  settings,
  errors,
  onSettingsChange,
  onSubmit
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Organization Settings</DialogTitle>
          <DialogDescription>
            Update your organization's basic information
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="settings-name">Organization Name</Label>
            <Input
              id="settings-name"
              value={settings.name}
              onChange={(e) => onSettingsChange('name', e.target.value)}
              className={errors.name ? 'border-destructive' : ''}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-description">Description</Label>
            <Input
              id="settings-description"
              value={settings.description}
              onChange={(e) => onSettingsChange('description', e.target.value)}
              placeholder="Brief description of your organization"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-slug">Slug</Label>
            <Input
              id="settings-slug"
              value={settings.slug}
              onChange={(e) => onSettingsChange('slug', e.target.value)}
              placeholder="organization-slug"
              className={errors.slug ? 'border-destructive' : ''}
            />
            {errors.slug && (
              <p className="text-sm text-destructive">{errors.slug}</p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onSubmit}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};