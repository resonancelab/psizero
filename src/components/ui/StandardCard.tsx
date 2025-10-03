import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface StandardCardProps {
  // Content
  title: string;
  description?: string;
  children: ReactNode;
  
  // Header customization
  icon?: LucideIcon;
  iconClassName?: string;
  badge?: {
    text: string;
    variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  };
  actions?: ReactNode;
  
  // Layout
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  
  // Behavior
  clickable?: boolean;
  onClick?: () => void;
  
  // Status
  loading?: boolean;
  error?: string;
}

/**
 * Standard card component that consolidates card patterns
 * Replaces repetitive Card + CardHeader + CardContent patterns across 40+ components
 */
export function StandardCard({
  title,
  description,
  children,
  icon: Icon,
  iconClassName,
  badge,
  actions,
  className,
  headerClassName,
  contentClassName,
  clickable = false,
  onClick,
  loading = false,
  error,
}: StandardCardProps) {
  const cardClassName = cn(
    'transition-all duration-200',
    clickable && 'cursor-pointer hover:shadow-lg hover:border-primary/20',
    loading && 'opacity-60',
    className
  );
  
  const handleClick = () => {
    if (clickable && onClick && !loading) {
      onClick();
    }
  };
  
  return (
    <Card className={cardClassName} onClick={handleClick}>
      <CardHeader className={cn('space-y-1', headerClassName)}>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {Icon && (
              <Icon className={cn('h-5 w-5', iconClassName)} />
            )}
            <span className="flex items-center gap-2">
              {title}
              {badge && (
                <Badge variant={badge.variant || 'default'} className="text-xs">
                  {badge.text}
                </Badge>
              )}
            </span>
          </CardTitle>
          {actions && (
            <div className="flex items-center gap-2">
              {actions}
            </div>
          )}
        </div>
        {description && (
          <p className="text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </CardHeader>
      <CardContent className={cn('space-y-4', contentClassName)}>
        {loading ? (
          <div className="space-y-3">
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
            <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
          </div>
        ) : error ? (
          <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
            {error}
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}

// Specialized variants for common patterns

export interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    label: string;
    isPositive?: boolean;
  };
  className?: string;
}

/**
 * Statistics card for dashboard displays
 */
export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  className,
}: StatCardProps) {
  return (
    <StandardCard
      title={title}
      description={description}
      icon={Icon}
      className={className}
    >
      <div className="space-y-2">
        <div className="text-2xl font-bold">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        {trend && (
          <div className="flex items-center text-sm">
            <span
              className={cn(
                'flex items-center gap-1',
                trend.isPositive !== false
                  ? 'text-green-600'
                  : 'text-red-600'
              )}
            >
              {trend.isPositive !== false ? '↗' : '↘'}
              {Math.abs(trend.value)}%
            </span>
            <span className="text-muted-foreground ml-2">
              {trend.label}
            </span>
          </div>
        )}
      </div>
    </StandardCard>
  );
}

export interface FeatureCardProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  features?: string[];
  action?: {
    text: string;
    onClick: () => void;
  };
  className?: string;
}

/**
 * Feature showcase card for landing pages
 */
export function FeatureCard({
  title,
  description,
  icon: Icon,
  features,
  action,
  className,
}: FeatureCardProps) {
  return (
    <StandardCard
      title={title}
      description={description}
      icon={Icon}
      className={className}
      actions={
        action && (
          <button
            onClick={action.onClick}
            className="text-sm text-primary hover:underline"
          >
            {action.text}
          </button>
        )
      }
    >
      {features && (
        <ul className="space-y-2">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center text-sm">
              <span className="w-1.5 h-1.5 bg-primary rounded-full mr-3" />
              {feature}
            </li>
          ))}
        </ul>
      )}
    </StandardCard>
  );
}

export interface StatusCardProps {
  title: string;
  status: 'success' | 'warning' | 'error' | 'info';
  message: string;
  details?: string;
  actions?: ReactNode;
  className?: string;
}

/**
 * Status display card for system states
 */
export function StatusCard({
  title,
  status,
  message,
  details,
  actions,
  className,
}: StatusCardProps) {
  const statusConfig = {
    success: {
      badgeVariant: 'default' as const,
      badgeText: 'Success',
      iconColor: 'text-green-600',
    },
    warning: {
      badgeVariant: 'secondary' as const,
      badgeText: 'Warning',
      iconColor: 'text-yellow-600',
    },
    error: {
      badgeVariant: 'destructive' as const,
      badgeText: 'Error',
      iconColor: 'text-red-600',
    },
    info: {
      badgeVariant: 'outline' as const,
      badgeText: 'Info',
      iconColor: 'text-blue-600',
    },
  };
  
  const config = statusConfig[status];
  
  return (
    <StandardCard
      title={title}
      badge={{
        text: config.badgeText,
        variant: config.badgeVariant,
      }}
      actions={actions}
      className={className}
    >
      <div className="space-y-3">
        <p className="text-sm font-medium">{message}</p>
        {details && (
          <p className="text-sm text-muted-foreground">{details}</p>
        )}
      </div>
    </StandardCard>
  );
}

export default StandardCard;