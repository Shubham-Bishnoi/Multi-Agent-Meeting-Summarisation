import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { 
  VideoIcon, 
  MailIcon, 
  MessageSquareIcon, 
  CalendarIcon,
  ArrowRightIcon,
  CheckIcon,
  UsersIcon,
  BrainIcon,
  ShieldIcon,
  TrendingUpIcon
} from "lucide-react";

const About = () => {
  const features = [
    {
      icon: <VideoIcon className="w-8 h-8 text-blue-500" />,
      title: "MEETINGS",
      description: "AI-generated summaries, transcripts, and video highlights to make your meetings more efficient, effective, and valuable.",
      color: "blue"
    },
    {
      icon: <MailIcon className="w-8 h-8 text-red-500" />,
      title: "EMAIL", 
      description: "Automated summaries, Q&A, and action items generated from your Gmail and Outlook inbox with Read's Productivity AI.",
      color: "red"
    },
    {
      icon: <MessageSquareIcon className="w-8 h-8 text-green-500" />,
      title: "MESSAGING",
      description: "Automated summaries, Q&A, and action items generated across your Teams and Slack messages with Read's Productivity AI.",
      color: "green"
    },
    {
      icon: <CalendarIcon className="w-8 h-8 text-purple-500" />,
      title: "SCHEDULING & MORE",
      description: "Go beyond better meetings with Read Smart Scheduler, workflow integrations, and so much more!",
      color: "purple"
    }
  ];

  const stats = [
    { number: "10M+", label: "Meetings Analyzed" },
    { number: "500K+", label: "Users Worldwide" },
    { number: "99.9%", label: "Uptime" },
    { number: "50+", label: "Integrations" }
  ];

  const values = [
    {
      icon: <BrainIcon className="w-6 h-6" />,
      title: "AI-Powered Intelligence",
      description: "Cutting-edge AI technology that understands context and delivers actionable insights."
    },
    {
      icon: <ShieldIcon className="w-6 h-6" />,
      title: "Privacy & Security",
      description: "Enterprise-grade security with SOC 2 compliance and end-to-end encryption."
    },
    {
      icon: <UsersIcon className="w-6 h-6" />,
      title: "Team Collaboration",
      description: "Built for teams with real-time collaboration and seamless workflow integration."
    },
    {
      icon: <TrendingUpIcon className="w-6 h-6" />,
      title: "Continuous Innovation",
      description: "Regular updates and new features based on user feedback and industry trends."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">IC</span>
              </div>
              <span className="text-xl font-bold">InsightCopilot</span>
            </Link>
            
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
      <section className="container mx-auto px-4 py-16 text-center">
        <Badge variant="secondary" className="mb-6">ABOUT US</Badge>
        <h1 className="text-5xl lg:text-6xl font-bold mb-6">
          Building The Future Of Work
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          InsightCopilot is building the future of work, where every interaction is improved with AI.
        </p>
        <Button size="lg" asChild>
          <Link to="/login">Get started</Link>
        </Button>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">{stat.number}</div>
              <div className="text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-2 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="p-8 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    {feature.icon}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-primary">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Values Section */}
      <section className="bg-muted/30 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Values</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We're committed to building technology that empowers teams and transforms how work gets done.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="text-center space-y-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                  {value.icon}
                </div>
                <h3 className="font-semibold">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-3xl font-bold">Ready to transform your workflow?</h2>
          <p className="text-lg text-muted-foreground">
            Join thousands of teams already using InsightCopilot to make their meetings more productive.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/login">
                Start Free Trial
                <ArrowRightIcon className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/support">Contact Sales</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;