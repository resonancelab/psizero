import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PendingInvite } from '../types';

interface InviteCardProps {
  invite: PendingInvite;
}

export const InviteCard: React.FC<InviteCardProps> = ({ invite }) => {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">{invite.email}</div>
            <div className="text-sm text-muted-foreground">
              Invited {new Date(invite.invited_at).toLocaleDateString()} by {invite.invited_by}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary">{invite.role}</Badge>
            <Badge variant={invite.status === 'pending' ? 'default' : 'destructive'}>
              {invite.status}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};