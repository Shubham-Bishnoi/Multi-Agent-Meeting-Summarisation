import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Link } from "react-router-dom";
import { useState } from "react";
import { 
  CheckIcon,
  XIcon,
  ArrowRightIcon,
  StarIcon,
  UsersIcon,
  ShieldIcon,
  ZapIcon,
  HeadphonesIcon,
  CrownIcon,
  BuildingIcon,
  GlobeIcon,
  LockIcon
} from "lucide-react";

const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(true);

  const plans = [
    {
      name: "Free",
      description: "Perfect for individuals and small teams getting started",
      price: { monthly: 0, annual: 0 },
      badge: "Recommended",
      features: [
        { name: "Up to 5 meetings per month", included: true },
        { name: "Basic AI transcription", included: true },
        { name: "Meeting summaries", included: true },
        { name: "Action item extraction", included: true },
        { name: "Basic search", included: true },
        { name: "Email integration", included: true },
        { name: "Mobile app access", included: true },
        { name: "Community support", included: true },
        { name: "Advanced AI features", included: false },
        { name: "Custom integrations", included: false },
        { name: "Priority support", included: false },
        { name: "Advanced analytics", included: false }
      ],
      cta: "Get Started Free",
      popular: true
    },
    {
      name: "Pro",
      description: "For growing teams that need advanced AI capabilities",
      price: { monthly: 15, annual: 12 },
      badge: "Most Popular",
      features: [
        { name: "Unlimited meetings", included: true },
        { name: "Advanced AI transcription", included: true },
        { name: "Smart meeting summaries", included: true },
        { name: "Advanced action items", included: true },
        { name: "AI-powered search", included: true },
        { name: "All integrations", included: true },
        { name: "Mobile app access", included: true },
        { name: "Email & chat support", included: true },
        { name: "Advanced AI features", included: true },
        { name: "Custom workflows", included: true },
        { name: "Analytics dashboard", included: true },
        { name: "Export capabilities", included: true }
      ],
      cta: "Start Pro Trial",
      popular: false
    },
    {
      name: "Business",
      description: "For larger teams with advanced security and admin needs",
      price: { monthly: 25, annual: 20 },
      badge: "Best Value",
      features: [
        { name: "Everything in Pro", included: true },
        { name: "Advanced admin controls", included: true },
        { name: "SSO integration", included: true },
        { name: "Advanced security", included: true },
        { name: "Custom branding", included: true },
        { name: "API access", included: true },
        { name: "Priority support", included: true },
        { name: "Custom integrations", included: true },
        { name: "Advanced analytics", included: true },
        { name: "Compliance features", included: true },
        { name: "Dedicated success manager", included: true },
        { name: "SLA guarantee", included: true }
      ],
      cta: "Start Business Trial",
      popular: false
    },
    {
      name: "Enterprise",
      description: "For large organizations with custom requirements",
      price: { monthly: "Custom", annual: "Custom" },
      badge: "Contact Sales",
      features: [
        { name: "Everything in Business", included: true },
        { name: "Custom deployment", included: true },
        { name: "On-premise options", included: true },
        { name: "Advanced compliance", included: true },
        { name: "Custom AI training", included: true },
        { name: "Dedicated infrastructure", included: true },
        { name: "24/7 phone support", included: true },
        { name: "Custom contracts", included: true },
        { name: "Advanced reporting", included: true },
        { name: "Multi-region support", included: true },
        { name: "Custom integrations", included: true },
        { name: "Professional services", included: true }
      ],
      cta: "Contact Sales",
      popular: false
    }
  ];

  const addOns = [
    {
      name: "Advanced Analytics",
      description: "Deep insights into meeting patterns, productivity metrics, and team performance",
      price: "$5/user/month",
      icon: <ZapIcon className="w-6 h-6" />
    },
    {
      name: "Custom AI Training",
      description: "Train our AI on your specific terminology, processes, and industry knowledge",
      price: "$500/month",
      icon: <CrownIcon className="w-6 h-6" />
    },
    {
      name: "Professional Services",
      description: "Dedicated implementation, training, and ongoing optimization support",
      price: "Contact Sales",
      icon: <HeadphonesIcon className="w-6 h-6" />
    }
  ];

  const faqs = [
    {
      question: "How does the free plan work?",
      answer: "The free plan includes up to 5 meetings per month with basic AI transcription, summaries, and action item extraction. Perfect for individuals or small teams getting started."
    },
    {
      question: "Can I change plans anytime?",
      answer: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate any billing differences."
    },
    {
      question: "What's included in the free trial?",
      answer: "All paid plans come with a 14-day free trial with full access to all features. No credit card required to start."
    },
    {
      question: "Do you offer discounts for annual billing?",
      answer: "Yes, annual billing saves you 20% compared to monthly billing. You can switch between monthly and annual billing at any time."
    },
    {
      question: "What integrations are included?",
      answer: "All plans include integrations with major platforms like Zoom, Google Meet, Teams, Slack, and more. Business and Enterprise plans include custom integrations."
    },
    {
      question: "Is my data secure?",
      answer: "Absolutely. We use enterprise-grade security with SOC 2 compliance, end-to-end encryption, and strict data privacy controls. Your data is never used to train our models."
    }
  ];

  const getPrice = (plan: any) => {
    if (typeof plan.price.monthly === 'string') return plan.price.monthly;
    const price = isAnnual ? plan.price.annual : plan.price.monthly;
    return price === 0 ? 'Free' : `$${price}`;
  };

  const getSavings = (plan: any) => {
    if (typeof plan.price.monthly === 'string' || plan.price.monthly === 0) return null;
    const savings = ((plan.price.monthly - plan.price.annual) / plan.price.monthly * 100).toFixed(0);
    return `Save ${savings}%`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">KA</span>
              </div>
              <span className="text-xl font-bold">KPMG AI</span>
            </Link>

            {/* Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/product" className="hover:text-primary transition-colors">Product</Link>
              <Link to="/integrations" className="hover:text-primary transition-colors">Integrations</Link>
              <Link to="/search-copilot" className="hover:text-primary transition-colors">Search Copilot</Link>
              <Link to="/pricing" className="text-primary font-medium">Pricing</Link>
              <Link to="/about" className="hover:text-primary transition-colors">About</Link>
            </div>

            {/* Auth buttons */}
            <div className="flex items-center space-x-4">
              <Link to="/support" className="text-primary hover:underline">Contact Sales</Link>
              <Link to="/login" className="hover:text-primary">Login</Link>
              <Button asChild>
                <Link to="/login">Try for free!</Link>
              </Button>
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <Badge variant="secondary" className="mb-4">Simple, Transparent Pricing</Badge>
          <h1 className="text-5xl lg:text-6xl font-bold mb-6">
            Choose the Perfect Plan
            <span className="text-primary block">for Your Team</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            Start free and scale as you grow. All plans include our core AI features with no hidden fees.
          </p>
          
          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-12">
            <span className={`text-lg ${!isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}>Monthly</span>
            <Switch
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
              className="data-[state=checked]:bg-primary"
            />
            <span className={`text-lg ${isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}>Annual</span>
            <Badge variant="secondary" className="ml-2">Save 20%</Badge>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="container mx-auto px-4 pb-16">
        <div className="grid lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {plans.map((plan, index) => (
            <Card key={index} className={`relative ${plan.popular ? 'border-purple-500 shadow-lg scale-105 ring-2 ring-purple-500/20' : ''}`}>
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className={plan.popular ? 'bg-purple-500 hover:bg-purple-600' : 'bg-secondary'}>
                    {plan.badge}
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription className="text-base">{plan.description}</CardDescription>
                
                <div className="py-4">
                  <div className="text-4xl font-bold">
                    {getPrice(plan)}
                    {typeof plan.price.monthly === 'number' && plan.price.monthly > 0 && (
                      <span className="text-lg font-normal text-muted-foreground">/user/month</span>
                    )}
                  </div>
                  {isAnnual && getSavings(plan) && (
                    <div className="text-sm text-green-600 font-medium mt-1">{getSavings(plan)}</div>
                  )}
                </div>
                
                <Button 
                  className={`w-full ${plan.popular ? 'bg-purple-500 hover:bg-purple-600 text-white' : ''}`}
                  variant={plan.popular ? 'default' : 'outline'}
                  asChild
                >
                  <Link to={plan.name === 'Enterprise' ? '/support' : '/login'}>
                    {plan.cta}
                    <ArrowRightIcon className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      {feature.included ? (
                        <CheckIcon className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      ) : (
                        <XIcon className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                      )}
                      <span className={`text-sm ${feature.included ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Add-ons Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Powerful Add-ons</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Enhance your plan with additional capabilities tailored to your specific needs
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {addOns.map((addon, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="text-primary">{addon.icon}</div>
                  </div>
                  <CardTitle className="text-xl">{addon.name}</CardTitle>
                  <CardDescription className="text-base">{addon.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary mb-4">{addon.price}</div>
                  <Button variant="outline" className="w-full" asChild>
                    <Link to="/support">Learn More</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise Features */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Enterprise-Grade Security & Compliance</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Built for the most demanding security and compliance requirements
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldIcon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">SOC 2 Compliant</h3>
              <p className="text-sm text-muted-foreground">Independently audited security controls</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <LockIcon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">End-to-End Encryption</h3>
              <p className="text-sm text-muted-foreground">Your data is encrypted in transit and at rest</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <GlobeIcon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">GDPR & CCPA Ready</h3>
              <p className="text-sm text-muted-foreground">Full compliance with privacy regulations</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <BuildingIcon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">SSO Integration</h3>
              <p className="text-sm text-muted-foreground">Seamless integration with your identity provider</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-muted-foreground">Everything you need to know about our pricing</p>
          </div>
          
          <div className="max-w-3xl mx-auto space-y-6">
            {faqs.map((faq, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{faq.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of teams already using KPMG AI to transform their meetings
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8 py-6" asChild>
              <Link to="/login">
                Start Free Trial
                <ArrowRightIcon className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6" asChild>
              <Link to="/support">Contact Sales</Link>
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground mt-4">
            Free forever for up to 5 meetings per month • No credit card required
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background border-t py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-sm">IC</span>
                </div>
                <span className="text-xl font-bold">InsightCopilot</span>
              </div>
              <p className="text-sm text-muted-foreground">
                AI-powered meeting intelligence for modern teams
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/product" className="hover:text-foreground">Features</Link></li>
                <li><Link to="/integrations" className="hover:text-foreground">Integrations</Link></li>
                <li><Link to="/search-copilot" className="hover:text-foreground">Search Copilot</Link></li>
                <li><Link to="/pricing" className="hover:text-foreground">Pricing</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/about" className="hover:text-foreground">About</Link></li>
                <li><Link to="/" className="hover:text-foreground">Blog</Link></li>
                <li><Link to="/" className="hover:text-foreground">Careers</Link></li>
                <li><Link to="/support" className="hover:text-foreground">Contact</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/" className="hover:text-foreground">Help Center</Link></li>
                <li><Link to="/" className="hover:text-foreground">Documentation</Link></li>
                <li><Link to="/" className="hover:text-foreground">Status</Link></li>
                <li><Link to="/support" className="hover:text-foreground">Support</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 KPMG AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Pricing;