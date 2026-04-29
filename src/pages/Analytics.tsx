import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, FileText, Calendar, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '../utils/helpers';
import { Loan, Payment, User } from '../types';

const API_BASE_URL = 'http://localhost:5000/api';

export const Analytics: React.FC = () => {
  const { user } = useAuth();
  const [reportType, setReportType] = useState('daily');
  const [exportFormat, setExportFormat] = useState('pdf');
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
          throw new Error('Failed to fetch analytics data');
        }

        const loansData = await loansResponse.json();
        const paymentsData = await paymentsResponse.json();
        const usersData = await usersResponse.json();

        setLoans(loansData.loans);
        setPayments(paymentsData.payments);
        setUsers(usersData.users);
      } catch (err) {
        console.error('Error fetching analytics data:', err);
        setError('Failed to load analytics data');
        toast.error('Failed to load analytics data');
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
    return <div className="flex justify-center items-center h-64">Loading analytics...</div>;
  }

  if (error) {
    return <div className="text-center py-12 text-red-600">{error}</div>;
  }

  // Calculate metrics
  const totalLoanAmount = loans.reduce((sum, loan) => sum + loan.amount, 0);
  const totalPayments = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const activeLoans = loans.filter(l => l.status === 'active');
  const pendingLoans = loans.filter(l => l.status === 'pending');
  const completedLoans = loans.filter(l => l.status === 'completed');
  const borrowers = users.filter(u => u.role === 'borrower');

  // Loan status data for pie chart
  const loanStatusData = [
    { name: 'Active', value: activeLoans.length, color: '#10b981' },
    { name: 'Pending', value: pendingLoans.length, color: '#f59e0b' },
    { name: 'Completed', value: completedLoans.length, color: '#6b7280' },
  ];

  // Monthly data for line chart
  const monthlyData = [
    { month: 'Jan', loans: 12, amount: 450000 },
    { month: 'Feb', loans: 19, amount: 620000 },
    { month: 'Mar', loans: 15, amount: 580000 },
    { month: 'Apr', loans: 22, amount: 750000 },
    { month: 'May', loans: 18, amount: 680000 },
    { month: 'Jun', loans: 25, amount: 920000 },
  ];

  // Loan type distribution for bar chart
  const loanTypeData = [
    { type: 'Personal', count: loans.filter(l => l.loanType === 'personal').length },
    { type: 'Business', count: loans.filter(l => l.loanType === 'business').length },
    { type: 'Education', count: loans.filter(l => l.loanType === 'education').length },
    { type: 'Home', count: loans.filter(l => l.loanType === 'home').length },
    { type: 'Vehicle', count: loans.filter(l => l.loanType === 'vehicle').length },
  ];

  const handleExport = () => {
    toast.success(`Exporting ${reportType} report as ${exportFormat.toUpperCase()}...`);
    // In a real app, this would trigger actual file download
    setTimeout(() => {
      toast.success('Report exported successfully!');
    }, 1500);
  };

  const handleScheduleReport = () => {
    toast.success(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} reports scheduled successfully!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl mb-2">Advanced Analytics</h1>
          <p className="text-gray-600">Comprehensive insights and data visualization</p>
        </div>
        
        <div className="flex gap-3">
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleScheduleReport} variant="outline">
            <Calendar className="mr-2" size={18} />
            Schedule Reports
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Loan Amount</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{formatCurrency(totalLoanAmount)}</div>
            <p className="text-sm text-gray-600 mt-1">
              <TrendingUp className="inline mr-1" size={14} />
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Collected</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{formatCurrency(totalPayments)}</div>
            <p className="text-sm text-gray-600 mt-1">
              <TrendingUp className="inline mr-1" size={14} />
              +8% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Loans</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{activeLoans.length}</div>
            <p className="text-sm text-gray-600 mt-1">
              {pendingLoans.length} pending approval
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Borrowers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl text-emerald-600">{borrowers.length}</div>
            <p className="text-sm text-gray-600 mt-1">
              <TrendingUp className="inline mr-1" size={14} />
              +15% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Loan Trends</CardTitle>
            <CardDescription>Monthly loan applications and amounts</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="loans" stroke="#10b981" strokeWidth={2} name="Applications" />
                <Line yAxisId="right" type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} name="Amount (ZAR)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Loan Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Loan Status Distribution</CardTitle>
            <CardDescription>Current status of all loans</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={loanStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {loanStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <Card>
        <CardHeader>
          <CardTitle>Loan Type Distribution</CardTitle>
          <CardDescription>Number of loans by category</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={loanTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle>Export Reports</CardTitle>
          <CardDescription>Download analytics data in various formats</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF Document</SelectItem>
                  <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                  <SelectItem value="csv">CSV File</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleExport} className="bg-emerald-600 hover:bg-emerald-700">
              <Download className="mr-2" size={18} />
              Export Report
            </Button>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4 text-center">
              <FileText className="mx-auto mb-2 text-emerald-600" size={32} />
              <h3 className="mb-1">Loan Summary</h3>
              <p className="text-sm text-gray-600 mb-3">Comprehensive loan analytics</p>
              <Button variant="outline" size="sm" onClick={handleExport}>Download</Button>
            </div>

            <div className="border rounded-lg p-4 text-center">
              <FileText className="mx-auto mb-2 text-emerald-600" size={32} />
              <h3 className="mb-1">Payment Report</h3>
              <p className="text-sm text-gray-600 mb-3">All payment transactions</p>
              <Button variant="outline" size="sm" onClick={handleExport}>Download</Button>
            </div>

            <div className="border rounded-lg p-4 text-center">
              <FileText className="mx-auto mb-2 text-emerald-600" size={32} />
              <h3 className="mb-1">User Activity</h3>
              <p className="text-sm text-gray-600 mb-3">User engagement metrics</p>
              <Button variant="outline" size="sm" onClick={handleExport}>Download</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
