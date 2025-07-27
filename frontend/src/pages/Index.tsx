import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import LiveSupportChat from "@/components/LiveSupportChat";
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
      quote: "KPMG AI has transformed how our team handles meetings. We never miss action items anymore.",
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
                <span className="text-primary-foreground font-bold text-sm">KA</span>
              </div>
              <span className="text-xl font-bold">KPMG AI</span>
            </div>

            {/* Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/product" className="hover:text-primary transition-colors">
                Product
              </Link>
              <Link to="/integrations" className="hover:text-primary transition-colors">
                Integrations
              </Link>
              <Link to="/search-copilot" className="flex items-center space-x-1 hover:text-primary transition-colors">
                <SearchIcon className="w-4 h-4" />
                <span>Search Copilot</span>
              </Link>
              <Link to="/pricing" className="hover:text-primary transition-colors">
                Pricing
              </Link>
              <Link to="/about" className="hover:text-primary transition-colors">About</Link>
            </div>

            {/* Auth buttons */}
            <div className="flex items-center space-x-4">
              <Link to="/support" className="text-primary hover:underline">Contact Sales</Link>
              <Link to="/login" className="hover:text-primary">Login</Link>
              <Button variant="outline" asChild>
                <Link to="http://localhost:8081/dashboard">Dashboard</Link>
              </Button>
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
                <span className="text-primary">KPMG Meeting</span>
                <br />
                <span className="text-foreground">Summary</span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
                KPMG Meeting Summary is your AI copilot—transforming meetings, emails, and 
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

                {/* Meeting Preview - Demo Video */}
                <div className="bg-muted/30 rounded-xl p-4 relative overflow-hidden">
                  <div className="flex items-center justify-center">
                    <div className="w-full max-w-md aspect-video rounded-lg overflow-hidden">
                      <iframe
                        width="100%"
                        height="100%"
                        src="https://www.youtube.com/embed/o5It97RoLVQ?start=1703"
                        title="Document Summarizer with LlamaIndex & Llama 3 | generative AI | LLAMAINDEX | Gen AI"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="rounded-lg"
                      ></iframe>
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
            {/* Apple */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#000000">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Apple</span>
            </div>
            
            {/* Google Meet */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24">
                <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Google Meet</span>
            </div>
            
            {/* Zoom */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#2D8CFF">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.568 14.29c-.12.359-.333.671-.618.906l-2.135 1.778c-.451.376-.998.564-1.548.564-.55 0-1.097-.188-1.548-.564L9.584 15.196c-.285-.235-.498-.547-.618-.906-.12-.359-.12-.75 0-1.109.12-.359.333-.671.618-.906l2.135-1.778c.902-.752 2.194-.752 3.096 0l2.135 1.778c.285.235.498.547.618.906.12.359.12.75 0 1.109z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Zoom</span>
            </div>
            
            {/* Microsoft Teams */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#5059C9">
                <path d="M21.53 4.306v15.363A.331.331 0 0 1 21.2 20H.8a.331.331 0 0 1-.33-.331V4.306A.331.331 0 0 1 .8 3.975h20.4a.331.331 0 0 1 .33.331zM.8 3.975h20.4c.183 0 .33.148.33.331v15.363a.331.331 0 0 1-.33.331H.8a.331.331 0 0 1-.33-.331V4.306c0-.183.147-.331.33-.331z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Teams</span>
            </div>
            
            {/* Gmail */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24">
                <path fill="#4285f4" d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-.904.732-1.636 1.636-1.636h.273L12 10.91l10.091-7.09h.273c.904 0 1.636.732 1.636 1.636z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Gmail</span>
            </div>
            
            {/* Outlook */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#0078D4">
                <path d="M7.462 0h9.076C19.37 0 21 1.63 21 4.462v15.076C21 22.37 19.37 24 16.538 24H7.462C4.63 24 3 22.37 3 19.538V4.462C3 1.63 4.63 0 7.462 0z"/>
                <path fill="white" d="M12 6c-3.314 0-6 2.686-6 6s2.686 6 6 6 6-2.686 6-6-2.686-6-6-6zm0 10.5c-2.485 0-4.5-2.015-4.5-4.5s2.015-4.5 4.5-4.5 4.5 2.015 4.5 4.5-2.015 4.5-4.5 4.5z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Outlook</span>
            </div>
            
            {/* Google Calendar */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24">
                <path fill="#4285f4" d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Calendar</span>
            </div>
            
            {/* HubSpot */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#FF7A59">
                <path d="M18.164 7.931V4.5a1.5 1.5 0 1 0-3 0v3.431a3.001 3.001 0 0 0-1.5 5.196V16.5a1.5 1.5 0 1 0 3 0v-3.373a3.001 3.001 0 0 0-1.5-5.196zM12 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">HubSpot</span>
            </div>
            
            {/* Salesforce */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#00A1E0">
                <path d="M8.5 5.5c0-2.485 2.015-4.5 4.5-4.5s4.5 2.015 4.5 4.5-2.015 4.5-4.5 4.5-4.5-2.015-4.5-4.5zm7 13c0 2.485-2.015 4.5-4.5 4.5s-4.5-2.015-4.5-4.5 2.015-4.5 4.5-4.5 4.5 2.015 4.5 4.5zm-11-6c0-2.485 2.015-4.5 4.5-4.5s4.5 2.015 4.5 4.5-2.015 4.5-4.5 4.5-4.5-2.015-4.5-4.5z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Salesforce</span>
            </div>
            
            {/* Jira */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#0052CC">
                <path d="M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.158A5.214 5.214 0 0 0 12.575 24V12.518c0-.556-.45-1.005-1.004-1.005zm1.004-1.005V0a5.218 5.218 0 0 0-5.232 5.215v2.158H5.213A5.214 5.214 0 0 0 0 12.587h11.571c.554 0 1.004-.45 1.004-1.005z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Jira</span>
            </div>
            
            {/* Confluence */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#172B4D">
                <path d="M.87 19.757c-.384.68-.384 1.519 0 2.199.384.68 1.093 1.098 1.87 1.098h18.52c.777 0 1.486-.418 1.87-1.098.384-.68.384-1.519 0-2.199L13.87 3.243c-.384-.68-1.093-1.098-1.87-1.098s-1.486.418-1.87 1.098L.87 19.757z"/>
              </svg>
              <span className="text-sm font-medium text-muted-foreground">Confluence</span>
            </div>
            
            {/* More */}
            <div className="flex items-center gap-2 p-4 rounded-xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg">
              <span className="text-sm font-medium text-muted-foreground">+ More</span>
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
              See how KPMG Meeting Summary is transforming the way teams work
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
            Join thousands of teams already using KPMG Meeting Summary to make their meetings more productive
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
                  <span className="text-primary-foreground font-bold text-sm">KA</span>
                </div>
                <span className="text-xl font-bold">KPMG Meeting Summary</span>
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
            <p>&copy; 2024 KPMG Meeting Summary. All rights reserved.</p>
          </div>
        </div>
      </footer>
      
      <LiveSupportChat />
    </div>
  );
};

export default Index;