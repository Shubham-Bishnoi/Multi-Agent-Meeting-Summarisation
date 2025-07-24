import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { 
  VideoIcon, 
  MailIcon, 
  MessageSquareIcon, 
  CalendarIcon,
  SearchIcon,
  PlayIcon,
  ChevronDownIcon,
  MicIcon,
  FileTextIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  StarIcon,
  UsersIcon,
  ClockIcon,
  TrendingUpIcon,
  ShieldCheckIcon,
  ZapIcon,
  BrainIcon,
  TargetIcon
} from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  const handleGetStarted = () => {
    navigate("/login");
  };

  const handleEmailSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      navigate("/login", { state: { email } });
    }
  };

  const integrations = [
    { name: "Apple", icon: "🍎" },
    { name: "Google Meet", icon: "📹" },
    { name: "Zoom", icon: "🎥" },
    { name: "Microsoft Teams", icon: "📊" },
    { name: "Gmail", icon: "📧" },
    { name: "Outlook", icon: "📮" },
    { name: "PowerPoint", icon: "📊" },
    { name: "HubSpot", icon: "🎯" },
    { name: "Salesforce", icon: "☁️" },
    { name: "Azure", icon: "🔷" },
    { name: "Confluence", icon: "📄" },
  ];

  const features = [
    {
      icon: <MicIcon className="w-8 h-8 text-primary" />,
      title: "AI Meeting Transcription",
      description: "Automatically transcribe meetings with industry-leading accuracy using OpenAI Whisper technology."
    },
    {
      icon: <FileTextIcon className="w-8 h-8 text-primary" />,
      title: "Intelligent Summaries",
      description: "Generate executive summaries, bullet points, and action items with advanced AI understanding."
    },
    {
      icon: <CheckCircleIcon className="w-8 h-8 text-primary" />,
      title: "Smart Task Extraction",
      description: "Automatically identify and assign action items with due dates and priority levels."
    },
    {
      icon: <SearchIcon className="w-8 h-8 text-primary" />,
      title: "Search Copilot",
      description: "Ask questions about your meetings and get instant answers with source citations."
    }
  ];

  const stats = [
    { number: "10M+", label: "Minutes Transcribed" },
    { number: "50K+", label: "Meetings Processed" },
    { number: "99.9%", label: "Uptime" },
    { number: "<2s", label: "Response Time" }
  ];

  const testimonials = [
    {
      quote: "InsightCopilot has transformed how our team handles meetings. We never miss action items anymore.",
      author: "Sarah Chen",
      role: "Product Manager",
      company: "TechCorp"
    },
    {
      quote: "The AI summaries are incredibly accurate. It's like having a personal assistant in every meeting.",
      author: "Michael Rodriguez",
      role: "Engineering Lead",
      company: "StartupXYZ"
    },
    {
      quote: "Search Copilot helps us find decisions from months ago in seconds. Game changer for our workflow.",
      author: "Emily Johnson",
      role: "Operations Director",
      company: "Enterprise Inc"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">IC</span>
              </div>
              <span className="text-xl font-bold">InsightCopilot</span>
            </div>

            {/* Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <div className="flex items-center space-x-1 cursor-pointer">
                <span>Product</span>
                <ChevronDownIcon className="w-4 h-4" />
              </div>
              <div className="flex items-center space-x-1 cursor-pointer">
                <span>Integrations</span>
                <ChevronDownIcon className="w-4 h-4" />
              </div>
              <div className="flex items-center space-x-1 cursor-pointer">
                <SearchIcon className="w-4 h-4" />
                <span>Search Copilot</span>
                <ChevronDownIcon className="w-4 h-4" />
              </div>
              <div className="flex items-center space-x-1 cursor-pointer">
                <span>Pricing</span>
                <ChevronDownIcon className="w-4 h-4" />
              </div>
              <Link to="/about" className="hover:text-primary">About</Link>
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

      {/* Announcement Banner */}
      <div className="bg-primary/10 border-b">
        <div className="container mx-auto px-4 py-2 text-center">
          <span className="text-sm">
            Introducing Search Copilot. Ask your data anything, for free. 
            <Link to="/about" className="text-primary hover:underline ml-1">Learn more</Link>
          </span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column */}
          <div className="space-y-8">
            <div className="space-y-6">
              <h1 className="text-6xl lg:text-7xl font-bold">
                <span className="text-primary">Messaging</span>
                <br />
                <span className="text-foreground">Copilot</span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
                InsightCopilot is your AI copilot—transforming meetings, emails, and 
                messages into summaries, insights, and instant answers 
                wherever you work.
              </p>
            </div>

            <div className="space-y-4">
              <Button size="lg" className="text-lg px-8 py-6" onClick={handleGetStarted}>
                Get Started for Free
              </Button>
              <p className="text-sm text-muted-foreground">
                Get 5 free meetings per month - no install, no credit card!
              </p>
            </div>
          </div>

          {/* Right Column - Demo Interface */}
          <div className="relative">
            <div className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-3xl p-8 backdrop-blur-sm border">
              {/* Search Interface */}
              <div className="bg-background rounded-2xl p-6 shadow-lg mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-muted rounded-full"></div>
                    <div className="w-8 h-8 bg-muted rounded-full"></div>
                    <div className="w-8 h-8 bg-muted rounded-full"></div>
                  </div>
                  <div className="flex space-x-2">
                    <div className="w-6 h-6 bg-muted rounded"></div>
                    <div className="w-6 h-6 bg-muted rounded"></div>
                  </div>
                </div>
                
                <div className="bg-muted/50 rounded-xl p-4 mb-4">
                  <div className="flex items-center space-x-3">
                    <SearchIcon className="w-5 h-5 text-muted-foreground" />
                    <span className="text-lg">What tasks are at risk or overdue?</span>
                  </div>
                </div>

                {/* Meeting Preview */}
                <div className="bg-muted/30 rounded-xl p-4 relative overflow-hidden">
                  <div className="flex items-center justify-center">
                    <div className="w-48 h-32 bg-gradient-to-br from-muted to-muted/50 rounded-lg flex items-center justify-center relative">
                      <PlayIcon className="w-12 h-12 text-primary" />
                      <div className="absolute inset-0 bg-black/20 rounded-lg"></div>
                    </div>
                  </div>
                  
                  {/* Floating Elements */}
                  <div className="absolute top-2 right-2 w-8 h-8 bg-primary/20 rounded-full"></div>
                  <div className="absolute bottom-2 left-2 w-6 h-6 bg-accent/20 rounded-full"></div>
                  <div className="absolute top-1/2 left-2 w-4 h-4 bg-secondary/20 rounded-full"></div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="text-xs">Answer</Badge>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <div className="w-2 h-2 bg-muted rounded-full"></div>
                      <div className="w-2 h-2 bg-muted rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Works with:
            </h2>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-8 mb-8">
            {/* First row of integrations */}
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-red-500 rounded-sm flex items-center justify-center text-white text-xs">🍎</span>
              Apple
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-gray-600 rounded-sm flex items-center justify-center text-white text-xs">📹</span>
              Google Meet
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-blue-500 rounded-sm flex items-center justify-center text-white text-xs">Z</span>
              Zoom
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-blue-600 rounded-sm flex items-center justify-center text-white text-xs">📊</span>
              Microsoft Teams
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-red-600 rounded-sm flex items-center justify-center text-white text-xs">📧</span>
              Gmail
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-red-500 rounded-sm flex items-center justify-center text-white text-xs">📮</span>
              Outlook
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-green-600 rounded-sm flex items-center justify-center text-white text-xs">📈</span>
              PowerPoint
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-orange-500 rounded-sm flex items-center justify-center text-white text-xs">🎯</span>
              HubSpot
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-blue-400 rounded-sm flex items-center justify-center text-white text-xs">☁️</span>
              Salesforce
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-blue-700 rounded-sm flex items-center justify-center text-white text-xs">⚡</span>
              Azure
            </div>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-8">
            {/* Second row of integrations */}
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="w-6 h-6 bg-blue-600 rounded-sm flex items-center justify-center text-white text-xs">📝</span>
              Confluence
            </div>
            <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
              <span className="text-sm">+ More</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-muted/30 py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Turn Conversations into Action with AI</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              From meeting recaps to Search Copilot, uncover the insights you need—when you need them.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MicIcon className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>Capture & Summarize</CardTitle>
                <CardDescription>
                  Auto-generated recaps, action items, and highlights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Works with Google Meet, Zoom, and Teams
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <SearchIcon className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>Find Answers Instantly</CardTitle>
                <CardDescription>
                  Search smarter—find insights across meetings, emails, and chats in seconds
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  AI-powered search with citations
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UsersIcon className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>Keep Everyone in the Loop</CardTitle>
                <CardDescription>
                  Break down silos by sharing knowledge across teams
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Seamlessly share summaries and decisions
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful AI Features</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to transform your meetings into actionable insights
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-primary text-primary-foreground py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index}>
                <div className="text-4xl font-bold mb-2">{stat.number}</div>
                <div className="text-primary-foreground/80">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Loved by Teams Worldwide</h2>
            <p className="text-xl text-muted-foreground">
              See how InsightCopilot is transforming the way teams work
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="">
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(5)].map((_, i) => (
                      <StarIcon key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <blockquote className="text-lg mb-4">
                    "{testimonial.quote}"
                  </blockquote>
                  <div className="text-sm">
                    <div className="font-semibold">{testimonial.author}</div>
                    <div className="text-muted-foreground">
                      {testimonial.role} at {testimonial.company}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-muted/30 py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Meetings?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of teams already using InsightCopilot to make their meetings more productive
          </p>
          
          <div className="max-w-md mx-auto mb-8">
            <form onSubmit={handleEmailSignup} className="flex gap-4">
              <Input
                type="email"
                placeholder="Enter your work email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" size="lg">
                Get Started
                <ArrowRightIcon className="w-4 h-4 ml-2" />
              </Button>
            </form>
          </div>
          
          <p className="text-sm text-muted-foreground">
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
                <li><Link to="/" className="hover:text-foreground">Features</Link></li>
                <li><Link to="/" className="hover:text-foreground">Integrations</Link></li>
                <li><Link to="/" className="hover:text-foreground">Security</Link></li>
                <li><Link to="/" className="hover:text-foreground">API</Link></li>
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
            <p>&copy; 2024 InsightCopilot. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;