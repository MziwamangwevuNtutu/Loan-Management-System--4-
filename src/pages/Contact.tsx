import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner@2.0.3';
import { storage } from '../utils/storage';
import { generateId, isValidEmail } from '../utils/helpers';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import { ContactMessage } from '../types';

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !subject || !message) {
      toast.error('Please fill all fields');
      return;
    }

    if (!isValidEmail(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const contactMessage: ContactMessage = {
        id: generateId(),
        name,
        email,
        subject,
        message,
        createdAt: new Date().toISOString(),
        responded: false,
      };

      storage.addContactMessage(contactMessage);

      toast.success('Message sent successfully! We will respond within 2-3 working days.');
      
      // Reset form
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl">Contact Us</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Have questions? We're here to help. Reach out to us and we'll respond as soon as possible.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Contact Form */}
        <Card>
          <CardHeader>
            <CardTitle>Send us a Message</CardTitle>
            <CardDescription>Fill out the form below and we'll get back to you soon</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject <span className="text-red-500">*</span></Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can we help you?"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message <span className="text-red-500">*</span></Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us more about your inquiry..."
                  rows={6}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-900 to-emerald-600"
                disabled={loading}
              >
                {loading ? 'Sending...' : (
                  <>
                    <Send className="mr-2" size={18} />
                    Send Message
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Get in Touch</CardTitle>
              <CardDescription>Other ways to reach us</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Mail className="text-blue-900" size={24} />
                </div>
                <div>
                  <h4 className="mb-1">Email</h4>
                  <p className="text-gray-600">support@loancarehub.co.za</p>
                  <p className="text-sm text-gray-500">We'll respond within 24 hours</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Phone className="text-emerald-600" size={24} />
                </div>
                <div>
                  <h4 className="mb-1">Phone</h4>
                  <p className="text-gray-600">+27 21 123 4567</p>
                  <p className="text-sm text-gray-500">Mon-Fri 8am-5pm SAST</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="text-amber-600" size={24} />
                </div>
                <div>
                  <h4 className="mb-1">Office</h4>
                  <p className="text-gray-600">Market Street, Woodstock</p>
                  <p className="text-gray-600">Cape Town, 7925</p>
                  <p className="text-gray-600">South Africa</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock className="text-purple-600" size={24} />
                </div>
                <div>
                  <h4 className="mb-1">Business Hours</h4>
                  <p className="text-gray-600">Monday - Friday: 8am - 5pm SAST</p>
                  <p className="text-gray-600">Saturday: 9am - 1pm SAST</p>
                  <p className="text-gray-600">Sunday: Closed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-900 to-emerald-600 text-white">
            <CardContent className="pt-6">
              <h3 className="text-xl mb-2">Need Urgent Help?</h3>
              <p className="mb-4 text-blue-100">
                For urgent matters related to your loan account, please call our 24/7 
                emergency hotline or use the in-app support chat.
              </p>
              <Button variant="secondary" className="w-full">
                <Phone className="mr-2" size={18} />
                Call Emergency Hotline
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="mb-1">How long does loan approval take?</h4>
                <p className="text-sm text-gray-600">
                  Most loans are reviewed within 2-3 working days. You'll receive an email 
                  notification once a decision is made.
                </p>
              </div>
              <div>
                <h4 className="mb-1">Can I pay off my loan early?</h4>
                <p className="text-sm text-gray-600">
                  Yes! There are no prepayment penalties. You can pay off your loan at any 
                  time to save on interest.
                </p>
              </div>
              <div>
                <h4 className="mb-1">What documents do I need?</h4>
                <p className="text-sm text-gray-600">
                  You'll need a government-issued ID, recent payslip, and proof of residence 
                  to complete your loan application.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
