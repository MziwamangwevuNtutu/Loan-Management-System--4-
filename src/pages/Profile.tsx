import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner@2.0.3';
import { isValidEmail, isValidPhone, hashPassword, verifyPassword, isStrongPassword } from '../utils/helpers';
import { User, Settings, Shield, CreditCard, AlertCircle } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Profile form
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bankAccount, setBankAccount] = useState(user?.bankAccount || '');

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  if (!user) return null;

  const handleUpdateProfile = () => {
    if (!fullName || !email || !phone) {
      toast.error('Please fill all required fields');
      return;
    }

    if (!isValidEmail(email)) {
      toast.error('Please enter a valid email');
      return;
    }

    if (!isValidPhone(phone)) {
      toast.error('Please enter a valid phone number');
      return;
    }

    updateProfile({
      fullName,
      email,
      phone,
      bankAccount,
    });

    setEditing(false);
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill all password fields');
      return;
    }

    if (!verifyPassword(currentPassword, user.password)) {
      toast.error('Current password is incorrect');
      return;
    }

    if (!isStrongPassword(newPassword)) {
      toast.error('Password must be at least 8 characters with uppercase, lowercase, and numbers');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    updateProfile({
      password: hashPassword(newPassword),
    });

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setChangingPassword(false);
    toast.success('Password changed successfully');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Profile & Settings</h1>
        <p className="text-gray-600">Manage your account information and preferences</p>
      </div>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <User size={24} />
                Personal Information
              </CardTitle>
              <CardDescription>Your account details and contact information</CardDescription>
            </div>
            {!editing ? (
              <Button onClick={() => setEditing(true)} variant="outline">
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button onClick={() => setEditing(false)} variant="outline">
                  Cancel
                </Button>
                <Button onClick={handleUpdateProfile} className="bg-gradient-to-r from-blue-900 to-emerald-600">
                  Save Changes
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={!editing}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!editing}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={!editing}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Account Type</Label>
            <div className="flex items-center gap-2">
              <Input
                id="role"
                value={user.role}
                disabled
                className="capitalize"
              />
              <Badge className="capitalize">{user.role}</Badge>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bankAccount">Bank Account (Optional)</Label>
            <Input
              id="bankAccount"
              value={bankAccount}
              onChange={(e) => setBankAccount(e.target.value)}
              placeholder="Enter your bank account number"
              disabled={!editing}
            />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield size={24} />
                Security
              </CardTitle>
              <CardDescription>Manage your password and security settings</CardDescription>
            </div>
            {!changingPassword && (
              <Button onClick={() => setChangingPassword(true)} variant="outline">
                Change Password
              </Button>
            )}
          </div>
        </CardHeader>
        {changingPassword && (
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              {newPassword && !isStrongPassword(newPassword) && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle size={14} />
                  Password must be at least 8 characters with uppercase, lowercase, and numbers
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle size={14} />
                  Passwords do not match
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setChangingPassword(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
                variant="outline"
              >
                Cancel
              </Button>
              <Button onClick={handleChangePassword} className="bg-gradient-to-r from-blue-900 to-emerald-600">
                Update Password
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Account Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings size={24} />
            Account Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Member Since</p>
              <p>{new Date(user.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Account Status</p>
              <Badge className="bg-green-600 mt-1">
                {user.verified ? 'Verified' : 'Unverified'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
