import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Crown, Shield, Eye, Trash2 } from 'lucide-react';
import { OrganizationMember } from '../types';

interface MemberCardProps {
  member: OrganizationMember;
  canManage: boolean;
  onUpdateRole: (memberId: string, newRole: string) => void;
  onRemove: (memberId: string) => void;
}

export const MemberCard: React.FC<MemberCardProps> = ({
  member,
  canManage,
  onUpdateRole,
  onRemove
}) => {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner': return <Crown className="h-4 w-4 text-yellow-600" />;
      case 'admin': return <Shield className="h-4 w-4 text-blue-600" />;
      default: return <Eye className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Avatar>
              <AvatarFallback>
                {((member.first_name || member.email || 'U').charAt(0) +
                  (member.last_name || member.email || 'U').charAt(1)).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">
                {member.first_name && member.last_name 
                  ? `${member.first_name} ${member.last_name}` 
                  : member.email}
              </div>
              <div className="text-sm text-muted-foreground">{member.email}</div>
              <div className="text-xs text-muted-foreground">
                Joined {new Date(member.joined_at).toLocaleDateString()}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              {getRoleIcon(member.role)}
              <Badge variant={member.role === 'owner' ? 'default' : 'secondary'}>
                {member.role}
              </Badge>
            </div>
            <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
              {member.status}
            </Badge>
            {canManage && member.role !== 'owner' && (
              <div className="flex space-x-1">
                <Select
                  value={member.role}
                  onValueChange={(value) => onUpdateRole(member.id, value)}
                >
                  <SelectTrigger className="w-20 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="member">Member</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRemove(member.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};