import React from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { ArrowLeft } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (page: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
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

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl mb-4">About EasyPay Loans</h1>
          <p className="text-xl text-gray-600">
            Your trusted partner in financial solutions
          </p>
        </div>

        <div className="prose max-w-none">
          <div className="bg-white rounded-lg p-8 mb-8">
            <h2 className="text-2xl mb-4">Who We Are</h2>
            <p className="text-gray-700 mb-4">
              EasyPay Loans is a leading South African financial services provider committed to making loans 
              accessible, affordable, and transparent for everyone. We understand that life can be unpredictable, 
              and sometimes you need financial assistance to bridge the gap.
            </p>
            <p className="text-gray-700">
              Founded with the mission to simplify the lending process, we leverage technology to provide 
              quick, efficient, and customer-friendly loan services across South Africa.
            </p>
          </div>

          <div className="bg-white rounded-lg p-8 mb-8">
            <h2 className="text-2xl mb-4">Our Mission</h2>
            <p className="text-gray-700">
              To provide accessible financial solutions that empower South Africans to achieve their goals 
              and overcome financial challenges. We strive to make the loan application process as simple 
              and transparent as possible, while maintaining the highest standards of customer service.
            </p>
          </div>

          <div className="bg-white rounded-lg p-8 mb-8">
            <h2 className="text-2xl mb-4">Our Values</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xl mb-2">Transparency</h3>
                <p className="text-gray-700">
                  We believe in clear communication with no hidden fees or surprise charges.
                </p>
              </div>
              <div>
                <h3 className="text-xl mb-2">Customer First</h3>
                <p className="text-gray-700">
                  Your needs and satisfaction are at the heart of everything we do.
                </p>
              </div>
              <div>
                <h3 className="text-xl mb-2">Integrity</h3>
                <p className="text-gray-700">
                  We operate with honesty and maintain the highest ethical standards.
                </p>
              </div>
              <div>
                <h3 className="text-xl mb-2">Innovation</h3>
                <p className="text-gray-700">
                  We continuously improve our services using the latest technology.
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-4xl text-emerald-600 mb-2">10,000+</div>
                <div className="text-gray-600">Happy Customers</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-4xl text-emerald-600 mb-2">R500M+</div>
                <div className="text-gray-600">Loans Disbursed</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-4xl text-emerald-600 mb-2">4.8/5</div>
                <div className="text-gray-600">Customer Rating</div>
              </CardContent>
            </Card>
          </div>

          <div className="bg-white rounded-lg p-8">
            <h2 className="text-2xl mb-4">Regulatory Compliance</h2>
            <p className="text-gray-700 mb-4">
              EasyPay Loans is a registered credit provider with the National Credit Regulator (NCR). 
              We comply with all provisions of the National Credit Act (NCA) and are committed to 
              responsible lending practices.
            </p>
            <p className="text-gray-700">
              We conduct thorough affordability assessments to ensure that our customers can comfortably 
              repay their loans without falling into financial distress.
            </p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <Button 
            size="lg" 
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={() => onNavigate('register')}
          >
            Apply for a Loan
          </Button>
        </div>
      </div>
    </div>
  );
};
