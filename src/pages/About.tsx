import React from 'react';
import { Logo } from '../components/Logo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Shield, Users, TrendingUp, Clock, Award, Heart } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>
        <h1 className="text-4xl">About LoanCare HubAssist</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Revolutionizing loan management with cutting-edge technology, 
          transparency, and a commitment to financial inclusion.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="text-red-500" />
              Our Mission
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">
              To empower individuals and businesses by providing accessible, transparent, 
              and efficient loan management solutions that build trust and foster financial growth.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="text-emerald-600" />
              Our Vision
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">
              To become the world's most trusted loan management platform, 
              where every individual and business has equal access to financial opportunities 
              through innovation and integrity.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Core Values */}
      <Card>
        <CardHeader>
          <CardTitle>Our Core Values</CardTitle>
          <CardDescription>The principles that guide everything we do</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                <Shield className="text-blue-900" size={32} />
              </div>
              <h3>Security & Trust</h3>
              <p className="text-sm text-gray-600">
                Your data and financial information are protected with industry-leading 
                security measures and encryption protocols.
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center">
                <Users className="text-emerald-600" size={32} />
              </div>
              <h3>Customer First</h3>
              <p className="text-sm text-gray-600">
                We put our customers at the heart of everything we do, 
                ensuring transparent processes and excellent support.
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto bg-amber-100 rounded-full flex items-center justify-center">
                <Clock className="text-amber-600" size={32} />
              </div>
              <h3>Speed & Efficiency</h3>
              <p className="text-sm text-gray-600">
                Our streamlined processes ensure quick loan approvals and 
                disbursements, getting you the funds when you need them most.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Why Choose Us */}
      <Card>
        <CardHeader>
          <CardTitle>Why Choose LoanCare HubAssist?</CardTitle>
          <CardDescription>What makes us different from traditional lending</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <Award className="text-blue-900 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h4>Competitive Rates</h4>
                  <p className="text-sm text-gray-600">
                    We offer some of the most competitive interest rates in the market, 
                    starting from as low as 7% APR for qualified borrowers.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <TrendingUp className="text-emerald-600 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h4>Flexible Terms</h4>
                  <p className="text-sm text-gray-600">
                    Choose repayment terms from 6 to 60 months that fit your financial 
                    situation and goals.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <Clock className="text-amber-600 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h4>Quick Processing</h4>
                  <p className="text-sm text-gray-600">
                    Get approval decisions within 2-3 working days, with funds 
                    disbursed shortly after approval.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <Shield className="text-blue-900 mt-1 flex-shrink-0" size={20} />
                <div>
                  <h4>100% Transparent</h4>
                  <p className="text-sm text-gray-600">
                    No hidden fees, no surprises. Every charge and term is clearly 
                    communicated upfront.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loan Types */}
      <Card>
        <CardHeader>
          <CardTitle>Our Loan Products</CardTitle>
          <CardDescription>Tailored solutions for every need</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Personal Loan', rate: '12.5% APR', description: 'For personal expenses and consolidation' },
              { name: 'Business Loan', rate: '10.0% APR', description: 'Grow your business with flexible financing' },
              { name: 'Education Loan', rate: '8.5% APR', description: 'Invest in your future education' },
              { name: 'Home Loan', rate: '7.0% APR', description: 'Make your dream home a reality' },
              { name: 'Auto Loan', rate: '9.0% APR', description: 'Drive away in your new vehicle' },
              { name: 'Emergency Loan', rate: '15.0% APR', description: 'Quick funds for urgent needs' },
            ].map((loan, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <h4 className="mb-1">{loan.name}</h4>
                <p className="text-emerald-600 mb-2">{loan.rate}</p>
                <p className="text-sm text-gray-600">{loan.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Company Info */}
      <Card>
        <CardHeader>
          <CardTitle>About Our Company</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-700">
            LoanCare HubAssist is a modern loan management system designed to bridge the gap between 
            traditional lending institutions and the digital age. Founded with the principle 
            that financial services should be accessible, transparent, and user-friendly, 
            we leverage cutting-edge technology to provide seamless loan management experiences.
          </p>
          <p className="text-gray-700">
            Our platform serves borrowers, lenders, and administrators with role-based access, 
            ensuring that each user has the tools and information they need. From loan 
            application to final repayment, every step is tracked, transparent, and secure.
          </p>
          <p className="text-gray-700">
            We're committed to financial inclusion and believe that everyone deserves access 
            to fair lending practices. Through innovation, integrity, and customer service, 
            we're building a future where loans work for everyone.
          </p>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl mb-2">10K+</div>
            <p className="text-sm text-gray-600">Happy Customers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl mb-2">R50M+</div>
            <p className="text-sm text-gray-600">Loans Disbursed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl mb-2">98%</div>
            <p className="text-sm text-gray-600">Satisfaction Rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-3xl mb-2">24/7</div>
            <p className="text-sm text-gray-600">Support Available</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
