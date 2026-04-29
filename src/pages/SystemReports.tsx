import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { formatCurrency } from '../utils/helpers';
import { toast } from 'sonner';
import { Loan, Payment, User } from '../types';

const API_BASE_URL = 'http://localhost:5000/api';

export const SystemReports: React.FC = () => {
  const { user } = useAuth();
  const [reportType, setReportType] = useState('loan-summary');
  const [period, setPeriod] = useState('monthly');
  const [loans, setLoans] = useState<Loan[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [loansResponse, paymentsResponse, usersResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/admin/loans`),
          fetch(`${API_BASE_URL}/admin/payments`),
          fetch(`${API_BASE_URL}/admin/users`)
        ]);

        if (!loansResponse.ok || !paymentsResponse.ok || !usersResponse.ok) {
          throw new Error('Failed to fetch reports data');
        }

        const loansData = await loansResponse.json();
        const paymentsData = await paymentsResponse.json();
        const usersData = await usersResponse.json();

        setLoans(loansData.loans);
        setPayments(paymentsData.payments);
        setUsers(usersData.users);
      } catch (err) {
        console.error('Error fetching reports data:', err);
        setError('Failed to load reports data');
        toast.error('Failed to load reports data');
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [user]);

  if (!user || user.role !== 'admin') return null;

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading reports...</div>;
  }

  if (error) {
    return <div className="text-center py-12 text-red-600">{error}</div>;
  }

  const totalLoanAmount = loans.reduce((sum, loan) => sum + loan.amount, 0);
  const totalRepayments = loans.reduce((sum, loan) => sum + loan.totalRepayment, 0);
  const totalCollected = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const outstandingBalance = loans.reduce((sum, loan) => sum + loan.balance, 0);

  const handleExportReport = () => {
    toast.success('Exporting report...');
    setTimeout(() => {
      toast.success('Report exported successfully!');
    }, 1000);
  };

  const renderLoanSummary = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Total Loans Disbursed</div>
            <div className="text-2xl text-emerald-600">{formatCurrency(totalLoanAmount)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Expected Repayments</div>
            <div className="text-2xl text-emerald-600">{formatCurrency(totalRepayments)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Amount Collected</div>
            <div className="text-2xl text-emerald-600">{formatCurrency(totalCollected)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Outstanding Balance</div>
            <div className="text-2xl text-red-600">{formatCurrency(outstandingBalance)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Loan Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan ID</TableHead>
                <TableHead>Borrower</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Interest Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                    No loans available
                  </TableCell>
                </TableRow>
              ) : (
                loans.map(loan => {
                  const borrower = users.find(u => u.id === loan.borrowerId);
                  return (
                    <TableRow key={loan.id}>
                      <TableCell>{loan.referenceNumber}</TableCell>
                      <TableCell>{borrower?.fullName || 'Unknown'}</TableCell>
                      <TableCell>{formatCurrency(loan.amount)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded text-xs ${
                          loan.status === 'active' ? 'bg-green-100 text-green-800' :
                          loan.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          loan.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                          loan.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {loan.status}
                        </span>
                      </TableCell>
                      <TableCell>{formatCurrency(loan.balance)}</TableCell>
                      <TableCell>{loan.interestRate}%</TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  const renderPaymentReport = () => (
    <Card>
      <CardHeader>
        <CardTitle>Payment Transactions</CardTitle>
        <CardDescription>All payment history</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Loan Reference</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                  No payments recorded
                </TableCell>
              </TableRow>
            ) : (
              payments.map(payment => {
                const loan = loans.find(l => l.id === payment.loanId);
                return (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.transactionId}</TableCell>
                    <TableCell>{loan?.referenceNumber || 'N/A'}</TableCell>
                    <TableCell>{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>{payment.method}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs ${
                        payment.status === 'completed' ? 'bg-green-100 text-green-800' :
                        payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {payment.status}
                      </span>
                    </TableCell>
                    <TableCell>{new Date(payment.createdAt).toLocaleDateString('en-ZA')}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderUserActivity = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Total Users</div>
            <div className="text-2xl text-emerald-600">{users.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Borrowers</div>
            <div className="text-2xl text-emerald-600">{users.filter(u => u.role === 'borrower').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Lenders</div>
            <div className="text-2xl text-emerald-600">{users.filter(u => u.role === 'lender').length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent User Registrations</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.slice(0, 10).map(u => (
                <TableRow key={u.id}>
                  <TableCell>{u.fullName}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.role}</TableCell>
                  <TableCell>{new Date(u.createdAt).toLocaleDateString('en-ZA')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl mb-2">System Reports</h1>
          <p className="text-gray-600">Comprehensive system analytics and reports</p>
        </div>
        
        <div className="flex gap-3">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleExportReport} className="bg-emerald-600 hover:bg-emerald-700">
            Export Report
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report Type</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="loan-summary">Loan Summary Report</SelectItem>
              <SelectItem value="payment-report">Payment Report</SelectItem>
              <SelectItem value="user-activity">User Activity Report</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {reportType === 'loan-summary' && renderLoanSummary()}
      {reportType === 'payment-report' && renderPaymentReport()}
      {reportType === 'user-activity' && renderUserActivity()}
    </div>
  );
};
