import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../utils/storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { formatCurrency, formatDateTime } from '../utils/helpers';
import { Download, Search, Filter } from 'lucide-react';
import { Button } from '../components/ui/button';

export const PaymentHistory: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  if (!user) return null;

  const payments = storage.getPaymentsByBorrowerId(user.id);
  const sortedPayments = payments.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const filteredPayments = sortedPayments.filter(payment => {
    const loan = storage.getLoanById(payment.loanId);
    return (
      payment.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan?.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Payment History</h1>
        <p className="text-gray-600">View all your loan payments and transactions</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{payments.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Amount Paid</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{formatCurrency(totalPaid)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Last Payment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">
              {payments.length > 0 ? formatCurrency(sortedPayments[0].amount) : formatCurrency(0)}
            </div>
            {payments.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">
                {formatDateTime(sortedPayments[0].createdAt)}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <Input
              placeholder="Search by transaction ID or loan reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment List */}
      <Card>
        <CardHeader>
          <CardTitle>All Transactions</CardTitle>
          <CardDescription>Complete history of your payments</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredPayments.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No payments found</p>
          ) : (
            <div className="space-y-4">
              {filteredPayments.map((payment) => {
                const loan = storage.getLoanById(payment.loanId);
                return (
                  <div
                    key={payment.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p>{loan?.referenceNumber || 'Unknown Loan'}</p>
                        <Badge className="bg-green-600">Completed</Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        Transaction ID: {payment.transactionId}
                      </p>
                      <p className="text-sm text-gray-600">
                        {formatDateTime(payment.createdAt)}
                      </p>
                      <p className="text-sm text-gray-600 capitalize">
                        Method: {payment.method.replace('_', ' ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 mt-4 md:mt-0">
                      <div className="text-right">
                        <p className="text-2xl">{formatCurrency(payment.amount)}</p>
                      </div>
                      <Button variant="outline" size="sm">
                        <Download size={16} />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
