import React from 'react';
import { Button } from '../components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface HowItWorksProps {
  onNavigate: (page: string) => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onNavigate }) => {
  const steps = [
    {
      number: '1',
      title: 'Apply Online',
      description: 'Fill out our simple application form with your personal and financial details. Upload required documents including ID, proof of residence, and payslip.',
    },
    {
      number: '2',
      title: 'Get Approved',
      description: 'Our team reviews your application within 24 hours. You will receive a notification via email and SMS once your application has been reviewed.',
    },
    {
      number: '3',
      title: 'Receive Funds',
      description: 'Once approved, funds are deposited directly to your bank account within 1-2 business days. You can track your loan status in your dashboard.',
    },
    {
      number: '4',
      title: 'Repay Your Loan',
      description: 'Make monthly payments through your dashboard. Set up automatic payments or pay manually. Track your payment history and remaining balance.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Button variant="ghost" onClick={() => onNavigate('home')}>
              <ArrowLeft className="mr-2" size={18} />
              Back to Home
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl mb-4">How It Works</h1>
          <p className="text-xl text-gray-600">
            Getting a loan with EasyPay is simple and straightforward
          </p>
        </div>

        <div className="space-y-12">
          {steps.map((step, index) => (
            <div key={index} className="flex gap-6">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center text-white text-2xl">
                  {step.number}
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl mb-3">{step.title}</h2>
                <p className="text-lg text-gray-600">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-emerald-50 border border-emerald-200 rounded-lg p-8">
          <h2 className="text-2xl mb-4">Required Documents</h2>
          <ul className="space-y-2 text-gray-700">
            <li>• Valid South African ID or Passport</li>
            <li>• Proof of residence (utility bill, bank statement)</li>
            <li>• Recent payslip or proof of income</li>
            <li>• Bank account details for fund disbursement</li>
          </ul>
        </div>

        <div className="mt-8 text-center">
          <Button 
            size="lg" 
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={() => onNavigate('register')}
          >
            Get Started Now
          </Button>
        </div>
      </div>
    </div>
  );
};
