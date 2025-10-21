'use client';

import { studentFinances } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const getStatusColor = (status: 'Pagado' | 'Pendiente' | 'Vencido') => {
  switch (status) {
    case 'Pagado':
      return 'border-green-500/30 bg-green-500/10 text-green-600';
    case 'Pendiente':
      return 'border-yellow-500/30 bg-yellow-500/10 text-yellow-600';
    case 'Vencido':
      return 'border-red-500/30 bg-red-500/10 text-red-600';
  }
};

export default function FinancesPage() {
  const totalBalance = studentFinances
    .filter((item) => item.status === 'Pendiente' || item.status === 'Vencido')
    .reduce((acc, item) => acc + item.amount, 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
                <CardTitle>Mis Finanzas</CardTitle>
                <CardDescription>
                    Revisa tu estado de cuenta, pagos pendientes y transacciones.
                </CardDescription>
            </div>
            <div className="rounded-lg border bg-card p-3 text-right">
                <p className="text-sm font-medium text-muted-foreground">Saldo Pendiente</p>
                <p className="text-2xl font-bold text-destructive">${totalBalance.toFixed(2)}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descripción</TableHead>
                <TableHead className="text-center">Estado</TableHead>
                <TableHead>Fecha de Vencimiento</TableHead>
                <TableHead className="text-right">Monto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentFinances.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.description}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className={getStatusColor(item.status)}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{format(new Date(item.dueDate), "dd 'de' MMMM, yyyy", { locale: es })}</TableCell>
                  <TableCell className="text-right font-mono">
                    ${item.amount.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
