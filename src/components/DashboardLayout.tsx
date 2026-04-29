import React, { useState } from 'react';
import { Logo } from './Logo';
import { Button } from './ui/button';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../utils/storage';
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  History,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  Calculator,
  CheckSquare,
  Users,
  BarChart,
  Mail,
  Info,
} from 'lucide-react';
import { Badge } from './ui/badge';

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  currentPage,
  onNavigate,
}) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  if (!user) return null;

  const notifications = storage.getNotificationsByUserId(user.id);
  const unreadCount = notifications.filter(n => !n.read).length;

  const borrowerMenuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'apply-loan', icon: FileText, label: 'Apply for Loan' },
    { id: 'my-loans', icon: CreditCard, label: 'My Loans' },
    { id: 'payments', icon: History, label: 'Payment History' },
    { id: 'calculator', icon: Calculator, label: 'Loan Calculator' },
    { id: 'notifications', icon: Bell, label: 'Notifications', badge: unreadCount },
    { id: 'profile', icon: Settings, label: 'Profile & Settings' },
  ];

  const lenderMenuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'loan-requests', icon: CheckSquare, label: 'Loan Requests' },
    { id: 'active-loans', icon: CreditCard, label: 'Active Loans' },
    { id: 'reports', icon: BarChart, label: 'Reports' },
    { id: 'notifications', icon: Bell, label: 'Notifications', badge: unreadCount },
    { id: 'profile', icon: Settings, label: 'Profile & Settings' },
  ];

  const adminMenuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'loan-approval', icon: CheckSquare, label: 'Loan Approval' },
    { id: 'users', icon: Users, label: 'User Management' },
    { id: 'reports', icon: BarChart, label: 'System Reports' },
    { id: 'analytics', icon: BarChart, label: 'Analytics' },
    { id: 'notifications', icon: Bell, label: 'Notifications', badge: unreadCount },
    { id: 'profile', icon: Settings, label: 'Profile & Settings' },
  ];

  const borrowerBottomMenuItems = [
    { id: 'about', icon: Info, label: 'About' },
    { id: 'contact', icon: Mail, label: 'Contact' },
  ];

  const bottomMenuItems = user.role === 'borrower' ? borrowerBottomMenuItems : [];

  const menuItems = 
    user.role === 'borrower' ? borrowerMenuItems :
    user.role === 'lender' ? lenderMenuItems :
    adminMenuItems;

  const handleLogout = () => {
    logout();
    onNavigate('login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white border-b border-gray-200 fixed top-0 left-0 right-0 z-30">
        <div className="px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Logo size="sm" />
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm">{user.fullName}</p>
              <p className="text-xs text-gray-500">{user.customerReference}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline ml-2">Logout</span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      <aside
        className={`
          fixed top-16 left-0 bottom-0 w-64 bg-white border-r border-gray-200 z-20
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        <div className="h-full overflow-y-auto p-4 flex flex-col">
          <nav className="space-y-1 flex-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                    ${isActive 
                      ? 'bg-gradient-to-r from-blue-900 to-emerald-600 text-white' 
                      : 'text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  <Icon size={20} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <Badge variant="destructive" className="ml-auto">
                      {item.badge}
                    </Badge>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-gray-200 pt-4 space-y-1">
            {bottomMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                    ${isActive 
                      ? 'bg-gradient-to-r from-blue-900 to-emerald-600 text-white' 
                      : 'text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  <Icon size={20} />
                  <span className="flex-1 text-left">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 min-h-screen">
        <div className="p-6">
          {children}
        </div>
      </main>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-10 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
