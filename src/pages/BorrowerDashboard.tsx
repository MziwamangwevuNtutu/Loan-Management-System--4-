import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../utils/storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import {
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react';
import { formatCurrency, formatDate, daysUntilDue } from '../utils/helpers';

interface BorrowerDashboardProps {
  onNavigate: (page: string) => void;
}

export const BorrowerDashboard: React.FC<BorrowerDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  
  if (!user) return null;

  const loans = storage.getLoansByBorrowerId(user.id);
  const activeLoans = loans.filter(l => l.status === 'active');
  const pendingLoans = loans.filter(l => l.status === 'pending');
  const payments = storage.getPaymentsByBorrowerId(user.id);

  const totalBorrowed = activeLoans.reduce((sum, loan) => sum + loan.amount, 0);
  const totalBalance = activeLoans.reduce((sum, loan) => sum + loan.balance, 0);
  const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);

  const upcomingPayment = activeLoans
    .filter(l => l.nextDueDate)
    .sort((a, b) => new Date(a.nextDueDate!).getTime() - new Date(b.nextDueDate!).getTime())[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Welcome back, {user.fullName}!</h1>
        <p className="text-gray-600">Here's an overview of your loan portfolio</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('my-loans')}>
          <CardHeader className="pb-2">
            <CardDescription>Active Loans</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{activeLoans.length}</div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('my-loans')}>
          <CardHeader className="pb-2">
            <CardDescription>Total Borrowed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{formatCurrency(totalBorrowed)}</div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('my-loans')}>
          <CardHeader className="pb-2">
            <CardDescription>Outstanding Balance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-amber-600">{formatCurrency(totalBalance)}</div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('payments')}>
          <CardHeader className="pb-2">
            <CardDescription>Total Paid</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-green-600">{formatCurrency(totalPaid)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Payment Alert */}
      {upcomingPayment && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Calendar className="text-amber-600" size={24} />
              <div className="flex-1">
                <CardTitle>Upcoming Payment</CardTitle>
                <CardDescription>
                  {daysUntilDue(upcomingPayment.nextDueDate!) > 0 
                    ? `Due in ${daysUntilDue(upcomingPayment.nextDueDate!)} days`
                    : 'Payment overdue'}
                </CardDescription>
              </div>
              <Button onClick={() => onNavigate('my-loans')}>
                Make Payment
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Loan: {upcomingPayment.referenceNumber}</p>
                <p className="text-sm text-gray-600">Amount Due: {formatCurrency(upcomingPayment.monthlyPayment)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Due Date: {formatDate(upcomingPayment.nextDueDate!)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>What would you like to do today?</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => onNavigate('apply-loan')}
              className="h-auto py-6 bg-emerald-600 hover:bg-emerald-700"
            >
              Apply for New Loan
            </Button>
            <Button
              onClick={() => onNavigate('calculator')}
              variant="outline"
              className="h-auto py-6"
            >
              Loan Calculator
            </Button>
            <Button
              onClick={() => onNavigate('payments')}
              variant="outline"
              className="h-auto py-6"
            >
              View Payment History
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Loans */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Loans</CardTitle>
            <CardDescription>Your currently active loan agreements</CardDescription>
          </CardHeader>
          <CardContent>
            {activeLoans.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No active loans</p>
            ) : (
              <div className="space-y-4">
                {activeLoans.slice(0, 3).map((loan) => {
                  const progress = ((loan.amount - loan.balance) / loan.amount) * 100;
                  return (
                    <div key={loan.id} className="p-4 border rounded-lg space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm text-gray-600">{loan.referenceNumber}</p>
                          <p className="capitalize">{loan.loanType} Loan</p>
                        </div>
                        <Badge className="bg-green-600">Active</Badge>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Progress</span>
                          <span>{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Balance:</span>
                        <span>{formatCurrency(loan.balance)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Loan Applications</CardTitle>
            <CardDescription>Status of your recent applications</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingLoans.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No pending applications</p>
            ) : (
              <div className="space-y-4">
                {pendingLoans.map((loan) => {
                  const statusConfig = {
                    pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
                    approved: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
                    rejected: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' },
                  };
                  
                  const config = statusConfig[loan.status] || statusConfig.pending;
                  const StatusIcon = config.icon;

                  return (
                    <div key={loan.id} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="text-sm text-gray-600">{loan.referenceNumber}</p>
                          <p className="capitalize">{loan.loanType} Loan</p>
                        </div>
                        <div className={`p-2 rounded-full ${config.bg}`}>
                          <StatusIcon className={config.color} size={20} />
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Amount:</span>
                        <span>{formatCurrency(loan.amount)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Applied:</span>
                        <span>{formatDate(loan.createdAt)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
