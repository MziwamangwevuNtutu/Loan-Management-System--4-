import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../utils/storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { formatDateTime } from '../utils/helpers';
import { Bell, CheckCheck, Info, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export const Notifications: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      setNotifications(storage.getNotificationsByUserId(user.id));
    }
  }, [user]);

  if (!user) return null;

  const unreadNotifications = notifications.filter(n => !n.read);

  const handleMarkAsRead = (notificationId: string) => {
    storage.markNotificationAsRead(notificationId);
    setNotifications(storage.getNotificationsByUserId(user.id));
    toast.success('Notification marked as read');
  };

  const handleMarkAllAsRead = () => {
    notifications.forEach(n => {
      if (!n.read) {
        storage.markNotificationAsRead(n.id);
      }
    });
    setNotifications(storage.getNotificationsByUserId(user.id));
    toast.success('All notifications marked as read');
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="text-green-600" size={24} />;
      case 'error':
        return <XCircle className="text-red-600" size={24} />;
      case 'warning':
        return <AlertCircle className="text-amber-600" size={24} />;
      default:
        return <Info className="text-blue-600" size={24} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl mb-2">Notifications</h1>
          <p className="text-gray-600">Stay updated with your loan activities</p>
        </div>
        {unreadNotifications.length > 0 && (
          <Button onClick={handleMarkAllAsRead} variant="outline">
            <CheckCheck className="mr-2" size={18} />
            Mark all as read
          </Button>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Bell size={32} className="text-blue-900" />
              <div className="text-3xl">{notifications.length}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Unread</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Bell size={32} className="text-amber-600" />
              <div className="text-3xl">{unreadNotifications.length}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>All Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="mx-auto mb-4 text-gray-400" size={48} />
              <p className="text-gray-600">No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border rounded-lg ${
                    !notification.read ? 'bg-blue-50 border-blue-200' : 'bg-white'
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">{getIcon(notification.type)}</div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <p className={!notification.read ? '' : 'text-gray-600'}>
                          {notification.message}
                        </p>
                        {!notification.read && (
                          <Badge className="ml-2 bg-blue-600">New</Badge>
                        )}
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-500">
                          {formatDateTime(notification.createdAt)}
                        </p>
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMarkAsRead(notification.id)}
                          >
                            Mark as read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
