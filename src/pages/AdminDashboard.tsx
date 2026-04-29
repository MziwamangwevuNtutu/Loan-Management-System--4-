import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { formatCurrency, formatDate } from '../utils/helpers';
import { User, Loan, Payment } from '../types';
import { toast } from 'sonner';

const API_BASE_URL = 'http://localhost:5000/api';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [usersResponse, loansResponse, paymentsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/admin/users`),
          fetch(`${API_BASE_URL}/admin/loans`),
          fetch(`${API_BASE_URL}/admin/payments`)
        ]);

        if (!usersResponse.ok || !loansResponse.ok || !paymentsResponse.ok) {
          throw new Error('Failed to fetch data from backend');
        }

        const usersData = await usersResponse.json();
        const loansData = await loansResponse.json();
        const paymentsData = await paymentsResponse.json();

        setUsers(usersData.users);
        setLoans(loansData.loans);
        setPayments(paymentsData.payments);
      } catch (err) {
        console.error('Error fetching admin data:', err);
        setError('Failed to load dashboard data');
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return <div>Access denied</div>;
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="text-center py-12 text-red-600">{error}</div>;
  }

  const borrowers = users.filter(u => u.role === 'borrower');
  const lenders = users.filter(u => u.role === 'lender');
  
  const pendingLoans = loans.filter(l => l.status === 'pending');
  const activeLoans = loans.filter(l => l.status === 'active');
  const completedLoans = loans.filter(l => l.status === 'completed');
  const rejectedLoans = loans.filter(l => l.status === 'rejected');

  const totalLoanAmount = loans.reduce((sum, loan) => sum + loan.amount, 0);
  const totalRepaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const totalOutstanding = activeLoans.reduce((sum, loan) => sum + loan.balance, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">System overview and management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('users')}>
          <CardHeader className="pb-2">
            <CardDescription>Total Users</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{users.length}</div>
            <div className="text-sm text-gray-600 mt-2">
              {borrowers.length} borrowers, {lenders.length} lenders
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('all-loans')}>
          <CardHeader className="pb-2">
            <CardDescription>Total Loans</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{loans.length}</div>
            <div className="text-sm text-gray-600 mt-2">
              {activeLoans.length} active, {pendingLoans.length} pending
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('all-loans')}>
          <CardHeader className="pb-2">
            <CardDescription>Total Disbursed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{formatCurrency(totalLoanAmount)}</div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('reports')}>
          <CardHeader className="pb-2">
            <CardDescription>Outstanding</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-red-600">{formatCurrency(totalOutstanding)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Loans</CardTitle>
          <CardDescription>Customer loan applications and status</CardDescription>
        </CardHeader>
        <CardContent>
          {loans.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No loans</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Borrower</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loans.map(loan => {
                  const borrower = users.find(u => u.id === loan.borrowerId);
                  return (
                    <TableRow key={loan.id}>
                      <TableCell>{loan.referenceNumber}</TableCell>
                      <TableCell>{borrower?.fullName || 'Unknown'}</TableCell>
                      <TableCell>{formatCurrency(loan.amount)}</TableCell>
                      <TableCell className="capitalize">{loan.loanType}</TableCell>
                      <TableCell>
                        <Badge 
                          className={
                            loan.status === 'active' ? 'bg-green-100 text-green-800' :
                            loan.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            loan.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                            loan.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                            'bg-red-100 text-red-800'
                          }
                        >
                          {loan.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatCurrency(loan.balance)}</TableCell>
                      <TableCell>{formatDate(loan.createdAt)}</TableCell>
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
            <div className="flex justify-between">
              <span className="text-gray-600">Rejected</span>
              <span>{rejectedLoans.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Financial Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Disbursed</span>
              <span>{formatCurrency(totalLoanAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Repaid</span>
              <span>{formatCurrency(totalRepaid)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Outstanding</span>
              <span className="text-red-600">{formatCurrency(totalOutstanding)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
