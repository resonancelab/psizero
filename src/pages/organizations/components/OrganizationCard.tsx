import React from 'react';
import { StandardCard } from "@/components/ui/StandardCard";
import { Badge } from "@/components/ui/badge";
import { Organization } from '@/hooks/useOrganizations';

interface OrganizationCardProps {
  organization: Organization;
  isCurrentOrg: boolean;
}

export const OrganizationCard: React.FC<OrganizationCardProps> = ({
  organization,
  isCurrentOrg
}) => {
  return (
    <StandardCard
      title={organization.name}
      description={organization.description || "No description"}
      badge={{ text: organization.role, variant: "secondary" }}
      className={isCurrentOrg ? "ring-2 ring-primary" : ""}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-sm text-muted-foreground">
          /{organization.slug}
        </span>
        <Badge variant={organization.is_active ? "default" : "secondary"}>
          {organization.is_active ? "Active" : "Inactive"}
        </Badge>
      </div>
    </StandardCard>
  );
};