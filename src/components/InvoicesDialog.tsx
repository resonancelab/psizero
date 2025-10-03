import { SimpleDialog } from "@/components/ui/BaseDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Receipt } from "lucide-react";
import { Invoice } from "@/hooks/useDashboard";

interface InvoicesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoices: Invoice[];
}

const InvoicesDialog = ({ open, onOpenChange, invoices }: InvoicesDialogProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-api-success/10 text-api-success';
      case 'pending': return 'bg-api-warning/10 text-api-warning';
      case 'failed': return 'bg-destructive/10 text-destructive';
      case 'cancelled': return 'bg-muted/10 text-muted-foreground';
      default: return 'bg-muted/10 text-muted-foreground';
    }
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const downloadInvoice = (invoiceNumber: string) => {
    const link = document.createElement('a');
    link.href = '#';
    link.download = `invoice-${invoiceNumber}.pdf`;
    link.click();
  };

  return (
    <SimpleDialog
      open={open}
      onOpenChange={onOpenChange}
      title="All Invoices"
      description="View and download all your invoices and payment history."
      size="lg"
    >
      <div className="space-y-4">
        {invoices.length === 0 ? (
          <div className="text-center py-8">
            <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No invoices found</p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono text-sm">
                      {invoice.invoice_number}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatAmount(invoice.amount_due, invoice.currency)}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(invoice.status)}>
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(invoice.created_at)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadInvoice(invoice.invoice_number)}
                        disabled={invoice.status !== 'paid'}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </SimpleDialog>
  );
};

export default InvoicesDialog;