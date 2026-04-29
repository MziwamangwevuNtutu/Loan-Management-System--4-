import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from './components/ui/sonner';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { HowItWorks } from './pages/HowItWorks';
import { AboutPage } from './pages/AboutPage';
import { DashboardLayout } from './components/DashboardLayout';
import { BorrowerDashboard } from './pages/BorrowerDashboard';
import { ApplyLoan } from './pages/ApplyLoan';
import { MyLoans } from './pages/MyLoans';
import { PaymentHistory } from './pages/PaymentHistory';
import { LoanCalculator } from './pages/LoanCalculator';
import { Notifications } from './pages/Notifications';
import { Profile } from './pages/Profile';
import { AdminDashboard } from './pages/AdminDashboard';
import { LenderDashboard } from './pages/LenderDashboard';
import { LoanApproval } from './pages/LoanApproval';
import { UserManagement } from './pages/UserManagement';
import { SystemReports } from './pages/SystemReports';
import { Analytics } from './pages/Analytics';
import { About } from './pages/About';
import { Contact } from './pages/Contact';

function AppContent() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  // If not authenticated, show home/login/register
  if (!user) {
    if (currentPage === 'register') {
      return <Register onNavigate={handleNavigate} />;
    }
    if (currentPage === 'login') {
      return <Login onNavigate={handleNavigate} />;
    }
    if (currentPage === 'forgot-password') {
      return <ForgotPassword onNavigate={handleNavigate} />;
    }
    if (currentPage === 'how-it-works') {
      return <HowItWorks onNavigate={handleNavigate} />;
    }
    if (currentPage === 'about-page') {
      return <AboutPage onNavigate={handleNavigate} />;
    }
    if (currentPage === 'calculator') {
      return (
        <div>
          <div className="bg-white border-b py-4">
            <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
              <button onClick={() => handleNavigate('home')} className="text-emerald-600 hover:text-emerald-700">
                ← Back to Home
              </button>
            </div>
          </div>
          <LoanCalculator />
        </div>
      );
    }
    return <Home onNavigate={handleNavigate} />;
  }

  // Render appropriate dashboard based on role
  const renderDashboard = () => {
    if (user.role === 'borrower') {
      return <BorrowerDashboard onNavigate={handleNavigate} />;
    } else if (user.role === 'lender') {
      return <LenderDashboard onNavigate={handleNavigate} />;
    } else if (user.role === 'admin') {
      return <AdminDashboard onNavigate={handleNavigate} />;
    }
    return <BorrowerDashboard onNavigate={handleNavigate} />;
  };

  // Render appropriate content based on current page
  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return renderDashboard();
      
      // Borrower pages
      case 'apply-loan':
        return <ApplyLoan onNavigate={handleNavigate} />;
      case 'my-loans':
        return <MyLoans onNavigate={handleNavigate} />;
      case 'payments':
        return <PaymentHistory />;
      case 'calculator':
        return <LoanCalculator />;
      
      // Admin/Lender pages
      case 'loan-approval':
      case 'loan-requests':
        return <LoanApproval />;
      case 'all-loans':
      case 'active-loans':
        return <MyLoans onNavigate={handleNavigate} />;
      case 'users':
        return <UserManagement />;
      case 'reports':
        return <SystemReports />;
      case 'analytics':
        return <Analytics />;
      
      // Common pages
      case 'notifications':
        return <Notifications />;
      case 'profile':
        return <Profile />;
      case 'about':
        return <About />;
      case 'contact':
        return <Contact />;
      
      default:
        return renderDashboard();
    }
  };

  return (
    <DashboardLayout currentPage={currentPage} onNavigate={handleNavigate}>
      {renderContent()}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster position="top-right" />
    </AuthProvider>
  );
}
