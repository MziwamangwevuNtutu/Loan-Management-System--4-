import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../utils/storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { formatCurrency, formatDate } from '../utils/helpers';

interface LenderDashboardProps {
  onNavigate: (page: string) => void;
}

export const LenderDashboard: React.FC<LenderDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();

  if (!user || user.role !== 'lender') {
    return <div>Access denied</div>;
  }

  const loans = storage.getLoans();
  const payments = storage.getPayments();

  const pendingLoans = loans.filter(l => l.status === 'pending');
  const activeLoans = loans.filter(l => l.status === 'active');
  const completedLoans = loans.filter(l => l.status === 'completed');

  const totalDisbursed = [...activeLoans, ...completedLoans].reduce((sum, loan) => sum + loan.amount, 0);
  const totalCollected = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const outstanding = activeLoans.reduce((sum, loan) => sum + loan.balance, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Lender Dashboard</h1>
        <p className="text-gray-600">Monitor loan portfolio and earnings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('loan-requests')}>
          <CardHeader className="pb-2">
            <CardDescription>Pending Requests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-amber-600">{pendingLoans.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Disbursed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{formatCurrency(totalDisbursed)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Collected</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{formatCurrency(totalCollected)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Outstanding</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-red-600">{formatCurrency(outstanding)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Customer Loans</CardTitle>
          <CardDescription>All customer loan applications</CardDescription>
        </CardHeader>
        <CardContent>
          {activeLoans.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No active loans yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Borrower</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Next Due</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeLoans.map(loan => {
                  const borrower = storage.getUserById(loan.borrowerId);
                  return (
                    <TableRow key={loan.id}>
                      <TableCell>{loan.referenceNumber}</TableCell>
                      <TableCell>{borrower?.fullName || 'Unknown'}</TableCell>
                      <TableCell>{formatCurrency(loan.amount)}</TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800">
                          {loan.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatCurrency(loan.balance)}</TableCell>
                      <TableCell>{loan.nextDueDate ? formatDate(loan.nextDueDate) : 'N/A'}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Loan Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Active Loans</span>
              <span>{activeLoans.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Pending Approval</span>
              <span>{pendingLoans.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Completed</span>
              <span>{completedLoans.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Financial Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Disbursed</span>
              <span>{formatCurrency(totalDisbursed)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Collected</span>
              <span>{formatCurrency(totalCollected)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Outstanding</span>
              <span className="text-red-600">{formatCurrency(outstanding)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
