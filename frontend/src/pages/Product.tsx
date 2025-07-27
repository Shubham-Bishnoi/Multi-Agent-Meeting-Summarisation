import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { 
  MicIcon, 
  FileTextIcon, 
  SearchIcon,
  CheckCircleIcon,
  PlayIcon,
  ClockIcon,
  UsersIcon,
  TrendingUpIcon,
  ShieldCheckIcon,
  ZapIcon,
  BrainIcon,
  TargetIcon,
  ArrowRightIcon,
  StarIcon,
  VideoIcon,
  MessageSquareIcon,
  CalendarIcon,
  MailIcon
} from "lucide-react";

const Product = () => {
  const features = [
    {
      icon: <MicIcon className="w-8 h-8 text-primary" />,
      title: "AI Meeting Transcription",
      description: "Automatically transcribe meetings with industry-leading accuracy using OpenAI Whisper technology.",
      benefits: ["99.5% accuracy rate", "Real-time transcription", "Multi-language support", "Speaker identification"]
    },
    {
      icon: <FileTextIcon className="w-8 h-8 text-primary" />,
      title: "Intelligent Summaries",
      description: "Generate executive summaries, bullet points, and action items with advanced AI understanding.",
      benefits: ["Executive summaries", "Key decisions", "Action items", "Meeting highlights"]
    },
    {
      icon: <CheckCircleIcon className="w-8 h-8 text-primary" />,
      title: "Smart Task Extraction",
      description: "Automatically identify and assign action items with due dates and priority levels.",
      benefits: ["Auto task detection", "Priority assignment", "Due date tracking", "Team notifications"]
    },
    {
      icon: <SearchIcon className="w-8 h-8 text-primary" />,
      title: "Search Copilot",
      description: "Ask questions about your meetings and get instant answers with source citations.",
      benefits: ["Natural language queries", "Instant answers", "Source citations", "Cross-meeting search"]
    },
    {
      icon: <UsersIcon className="w-8 h-8 text-primary" />,
      title: "Team Collaboration",
      description: "Share insights and collaborate seamlessly across your organization.",
      benefits: ["Team workspaces", "Shared insights", "Role-based access", "Integration sync"]
    },
    {
      icon: <ShieldCheckIcon className="w-8 h-8 text-primary" />,
      title: "Enterprise Security",
      description: "Bank-grade security with SOC 2 compliance and end-to-end encryption.",
      benefits: ["SOC 2 compliant", "End-to-end encryption", "GDPR ready", "Data residency"]
    }
  ];

  const useCases = [
    {
      icon: <VideoIcon className="w-6 h-6 text-primary" />,
      title: "Sales Teams",
      description: "Never miss a deal detail. Capture every customer interaction and follow up automatically.",
      metrics: "40% faster deal closure"
    },
    {
      icon: <BrainIcon className="w-6 h-6 text-primary" />,
      title: "Product Teams",
      description: "Turn user feedback into actionable insights. Track feature requests and decisions.",
      metrics: "60% better feature adoption"
    },
    {
      icon: <TargetIcon className="w-6 h-6 text-primary" />,
      title: "Executive Teams",
      description: "Stay informed with executive summaries. Make data-driven decisions faster.",
      metrics: "50% time saved on reporting"
    },
    {
      icon: <UsersIcon className="w-6 h-6 text-primary" />,
      title: "HR Teams",
      description: "Document interviews and performance reviews. Ensure compliance and consistency.",
      metrics: "80% more consistent evaluations"
    }
  ];

  const integrations = [
    { name: "Zoom", logo: "🎥" },
    { name: "Google Meet", logo: "📹" },
    { name: "Microsoft Teams", logo: "📊" },
    { name: "Slack", logo: "💬" },
    { name: "Salesforce", logo: "☁️" },
    { name: "HubSpot", logo: "🎯" },
    { name: "Jira", logo: "🔷" },
    { name: "Notion", logo: "📝" }
  ];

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
              <Link to="/product" className="text-primary font-medium">Product</Link>
              <Link to="/integrations" className="hover:text-primary transition-colors">Integrations</Link>
              <Link to="/search-copilot" className="hover:text-primary transition-colors">Search Copilot</Link>
              <Link to="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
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
          <Badge variant="secondary" className="mb-4">AI-Powered Meeting Intelligence</Badge>
          <h1 className="text-5xl lg:text-6xl font-bold mb-6">
            Transform Every Meeting Into
            <span className="text-primary block">Actionable Insights</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            KPMG AI uses advanced AI to automatically transcribe, summarize, and extract action items 
            from your meetings. Never miss important decisions or follow-ups again.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8 py-6" asChild>
              <Link to="/login">Start Free Trial</Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6">
              <PlayIcon className="w-5 h-5 mr-2" />
              Watch Demo
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Free forever for up to 5 meetings per month • No credit card required
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful AI Features</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to transform your meetings into actionable insights
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {feature.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <CheckCircleIcon className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Built for Every Team</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              See how different teams use KPMG AI to improve their workflows
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {useCases.map((useCase, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    {useCase.icon}
                  </div>
                  <CardTitle className="text-lg">{useCase.title}</CardTitle>
                  <CardDescription>{useCase.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-primary/5 rounded-lg p-3">
                    <div className="text-2xl font-bold text-primary">{useCase.metrics}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations Preview */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Works With Your Favorite Tools</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Seamlessly integrate with the tools you already use
            </p>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-8 mb-8">
            {integrations.map((integration, index) => (
              <div key={index} className="flex items-center gap-3 p-4 bg-background rounded-xl border hover:shadow-md transition-shadow">
                <span className="text-2xl">{integration.logo}</span>
                <span className="font-medium">{integration.name}</span>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Button variant="outline" asChild>
              <Link to="/integrations">
                View All Integrations
                <ArrowRightIcon className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Meetings?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of teams already using KPMG AI to make their meetings more productive
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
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

export default Product;