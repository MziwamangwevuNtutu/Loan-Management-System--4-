import React from 'react';
import { Logo } from '../components/Logo';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { CheckCircle, Shield, Clock, Smartphone, ArrowRight, Phone, Mail } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const features = [
    {
      icon: Clock,
      title: 'Fast Approval',
      description: 'Get approved in as little as 30 minutes',
    },
    {
      icon: Shield,
      title: 'Secure & Safe',
      description: 'Your data is protected with bank-level security',
    },
    {
      icon: CheckCircle,
      title: 'Easy Process',
      description: 'Simple application process with minimal documentation',
    },
    {
      icon: Smartphone,
      title: 'Mobile Friendly',
      description: 'Apply anywhere, anytime from your phone',
    },
  ];

  const steps = [
    {
      number: '1',
      title: 'Apply Online',
      description: 'Fill out our simple application form',
    },
    {
      number: '2',
      title: 'Get Approved',
      description: 'Receive approval within minutes',
    },
    {
      number: '3',
      title: 'Receive Funds',
      description: 'Money deposited directly to your account',
    },
  ];

  const testimonials = [
    {
      name: 'Thabo Mkhize',
      location: 'Cape Town',
      text: 'EasyPay made getting a loan so simple. I was approved in 20 minutes and had the money the next day!',
      rating: 5,
    },
    {
      name: 'Sarah van der Merwe',
      location: 'Johannesburg',
      text: 'The process was transparent and straightforward. No hidden fees, and the customer service was excellent.',
      rating: 5,
    },
    {
      name: 'Kabelo Ndlovu',
      location: 'Durban',
      text: 'I needed emergency funds and EasyPay came through. Highly recommend their service!',
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Logo size="md" />
            
            <div className="hidden md:flex items-center gap-6">
              <a href="#home" className="text-gray-700 hover:text-emerald-600 transition-colors">Home</a>
              <button onClick={() => onNavigate('how-it-works')} className="text-gray-700 hover:text-emerald-600 transition-colors">How It Works</button>
              <button onClick={() => onNavigate('about-page')} className="text-gray-700 hover:text-emerald-600 transition-colors">About</button>
              <a href="#testimonials" className="text-gray-700 hover:text-emerald-600 transition-colors">Testimonials</a>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="ghost" onClick={() => onNavigate('login')}>
                Sign In
              </Button>
              <Button 
                className="bg-emerald-600 hover:bg-emerald-700"
                onClick={() => onNavigate('register')}
              >
                Create Account
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Top Bar */}
      <div className="bg-gray-900 text-white py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Phone size={14} />
                <span>0860 994 162</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} />
                <span>support@easypayloans.co.za</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section id="home" className="bg-gradient-to-br from-emerald-50 to-teal-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl mb-6">
                Fast, Transparent Loans <span className="text-emerald-600">Made Easy</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Get the funds you need quickly with our simple, secure loan application process. 
                Trusted by thousands of South Africans.
              </p>
              <div className="flex gap-4">
                <Button 
                  size="lg" 
                  className="bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => onNavigate('register')}
                >
                  Apply Now <ArrowRight className="ml-2" size={20} />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  onClick={() => onNavigate('calculator')}
                >
                  Calculate Loan
                </Button>
              </div>
            </div>
            
            <div className="relative">
              <Card className="border-none shadow-2xl">
                <CardContent className="p-8">
                  <div className="space-y-4">
                    <h3 className="text-2xl">Loan Calculator</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm text-gray-600">Amount Needed</label>
                        <div className="text-3xl text-emerald-600">R 50,000</div>
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">Monthly Repayment</label>
                        <div className="text-2xl">R 4,500</div>
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">Period</label>
                        <div className="text-xl">12 months</div>
                      </div>
                    </div>
                    <Button 
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => onNavigate('register')}
                    >
                      Get Started
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl mb-4">Why Choose EasyPay Loans?</h2>
            <p className="text-xl text-gray-600">
              We make borrowing simple, fast, and transparent. Here's what sets us apart.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="border-2 hover:border-emerald-600 transition-colors">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon className="text-emerald-600" size={32} />
                    </div>
                    <h3 className="text-xl mb-2">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">
              Get your loan in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-20 h-20 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-3xl">
                  {step.number}
                </div>
                <h3 className="text-2xl mb-3">{step.title}</h3>
                <p className="text-gray-600 text-lg">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl mb-6">About EasyPay Loans</h2>
              <p className="text-lg text-gray-600 mb-6">
                We are a leading South African financial services provider committed to making loans 
                accessible, affordable, and transparent for everyone.
              </p>
              <p className="text-lg text-gray-600 mb-6">
                With years of experience in the industry, we understand the challenges people face 
                when seeking financial assistance. That's why we've streamlined our process to be 
                as simple and stress-free as possible.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="text-emerald-600" size={24} />
                  <span className="text-lg">Registered with NCR</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="text-emerald-600" size={24} />
                  <span className="text-lg">Transparent pricing</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="text-emerald-600" size={24} />
                  <span className="text-lg">24/7 customer support</span>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-emerald-100 to-teal-100 p-12 rounded-2xl">
              <div className="space-y-8">
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <div className="text-4xl text-emerald-600 mb-2">10,000+</div>
                  <div className="text-gray-600">Happy Customers</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <div className="text-4xl text-emerald-600 mb-2">R500M+</div>
                  <div className="text-gray-600">Loans Disbursed</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <div className="text-4xl text-emerald-600 mb-2">4.8/5</div>
                  <div className="text-gray-600">Customer Rating</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl mb-4">What Our Customers Say</h2>
            <p className="text-xl text-gray-600">
              Don't just take our word for it
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-2">
                <CardContent className="p-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <span key={i} className="text-yellow-400 text-xl">★</span>
                    ))}
                  </div>
                  <p className="text-gray-700 mb-6 italic">"{testimonial.text}"</p>
                  <div>
                    <div className="text-lg">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.location}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl mb-6">Ready to Get Started?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of satisfied customers who trust EasyPay Loans for their financial needs.
          </p>
          <Button 
            size="lg" 
            className="bg-white text-emerald-600 hover:bg-gray-100"
            onClick={() => onNavigate('register')}
          >
            Apply for a Loan Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <Logo size="md" className="mb-4" />
              <p className="text-gray-400">
                Making loans accessible and affordable for all South Africans.
              </p>
            </div>
            <div>
              <h3 className="text-lg mb-4">Quick Links</h3>
              <div className="space-y-2">
                <a href="#home" className="block text-gray-400 hover:text-white transition-colors">Home</a>
                <a href="#about" className="block text-gray-400 hover:text-white transition-colors">About Us</a>
                <a onClick={() => onNavigate('calculator')} className="block text-gray-400 hover:text-white transition-colors cursor-pointer">Calculator</a>
              </div>
            </div>
            <div>
              <h3 className="text-lg mb-4">Legal</h3>
              <div className="space-y-2">
                <a href="#" className="block text-gray-400 hover:text-white transition-colors">Terms & Conditions</a>
                <a href="#" className="block text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="block text-gray-400 hover:text-white transition-colors">Disclaimer</a>
              </div>
            </div>
            <div>
              <h3 className="text-lg mb-4">Contact</h3>
              <div className="space-y-2 text-gray-400">
                <p>0860 994 162</p>
                <p>support@easypayloans.co.za</p>
                <p>Cape Town, South Africa</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 EasyPay Loans. All rights reserved. NCR Registered.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
