import React, { ReactNode } from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '@/components/layout/PageLayout';
import Section from '@/components/layout/Section';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

export interface StandardPageProps {
  // Content
  children: ReactNode;
  
  // Header
  title?: string;
  description?: string;
  
  // Layout
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '6xl' | '7xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  background?: 'default' | 'muted' | 'gradient';
  
  // Navigation
  breadcrumbs?: BreadcrumbItem[];
  backButton?: {
    href: string;
    label?: string;
  };
  
  // Header actions
  actions?: ReactNode;
  
  // Customization
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  
  // Loading state
  loading?: boolean;
}

const maxWidthClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '4xl': 'max-w-4xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
  full: 'max-w-full',
};

/**
 * Standard page layout that consolidates page patterns
 * Replaces repetitive PageLayout + Section + container patterns across 50+ pages
 */
export function StandardPage({
  children,
  title,
  description,
  maxWidth = '6xl',
  padding = 'lg',
  background = 'default',
  breadcrumbs,
  backButton,
  actions,
  className,
  headerClassName,
  contentClassName,
  loading = false,
}: StandardPageProps) {
  const containerClass = cn(
    maxWidthClasses[maxWidth],
    'mx-auto',
    className
  );

  return (
    <PageLayout>
      <Section
        background={background}
        padding={padding === 'none' ? 'sm' : padding}
        className={cn(padding === 'none' && 'py-0', 'min-h-screen')}
      >
        <div className={containerClass}>
          {/* Breadcrumbs */}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav className="mb-6" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2 text-sm">
                <li>
                  <Link
                    to="/"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Home className="h-4 w-4" />
                  </Link>
                </li>
                {breadcrumbs.map((item, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    {item.href && !item.current ? (
                      <Link
                        to={item.href}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span
                        className={cn(
                          item.current
                            ? 'text-foreground font-medium'
                            : 'text-muted-foreground'
                        )}
                      >
                        {item.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Back Button */}
          {backButton && (
            <div className="mb-6">
              <Button variant="ghost" size="sm" asChild>
                <Link to={backButton.href} className="flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 rotate-180" />
                  {backButton.label || 'Back'}
                </Link>
              </Button>
            </div>
          )}

          {/* Page Header */}
          {(title || description || actions) && (
            <div className={cn('mb-8', headerClassName)}>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  {title && (
                    <h1 className="text-3xl font-bold tracking-tight">
                      {title}
                    </h1>
                  )}
                  {description && (
                    <p className="text-lg text-muted-foreground max-w-3xl">
                      {description}
                    </p>
                  )}
                </div>
                {actions && (
                  <div className="flex items-center gap-3">
                    {actions}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Content */}
          <div className={cn('space-y-6', contentClassName)}>
            {loading ? (
              <PageSkeleton />
            ) : (
              children
            )}
          </div>
        </div>
      </Section>
    </PageLayout>
  );
}

/**
 * Loading skeleton for page content
 */
function PageSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="space-y-3">
        <div className="h-8 bg-muted rounded animate-pulse w-1/3" />
        <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
      </div>
      
      {/* Content skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3 p-6 border rounded-lg">
            <div className="h-6 bg-muted rounded animate-pulse w-3/4" />
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse w-5/6" />
            <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Specialized layouts for common page types

export interface DashboardPageProps extends StandardPageProps {
  stats?: ReactNode;
  sidebar?: ReactNode;
}

/**
 * Dashboard layout with optional stats and sidebar
 */
export function DashboardPage({
  stats,
  sidebar,
  children,
  ...props
}: DashboardPageProps) {
  return (
    <StandardPage {...props}>
      {stats && (
        <div className="mb-8">
          {stats}
        </div>
      )}
      
      <div className={cn(
        'grid gap-6',
        sidebar ? 'lg:grid-cols-4' : 'grid-cols-1'
      )}>
        {sidebar && (
          <div className="lg:col-span-1">
            {sidebar}
          </div>
        )}
        <div className={sidebar ? 'lg:col-span-3' : 'col-span-1'}>
          {children}
        </div>
      </div>
    </StandardPage>
  );
}

export interface FormPageProps extends StandardPageProps {
  formActions?: ReactNode;
  formWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

/**
 * Form-focused page layout
 */
export function FormPage({
  formActions,
  formWidth = 'lg',
  children,
  ...props
}: FormPageProps) {
  const formWidthClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <StandardPage {...props}>
      <div className="flex justify-center">
        <div className={cn(formWidthClasses[formWidth], 'w-full')}>
          {children}
          {formActions && (
            <div className="mt-8 flex justify-end space-x-3">
              {formActions}
            </div>
          )}
        </div>
      </div>
    </StandardPage>
  );
}

export interface ListPageProps extends StandardPageProps {
  filters?: ReactNode;
  toolbar?: ReactNode;
}

/**
 * List/table page layout with filters and toolbar
 */
export function ListPage({
  filters,
  toolbar,
  children,
  ...props
}: ListPageProps) {
  return (
    <StandardPage {...props}>
      {(filters || toolbar) && (
        <div className="space-y-4 mb-6">
          {filters}
          {toolbar}
        </div>
      )}
      {children}
    </StandardPage>
  );
}

export default StandardPage;