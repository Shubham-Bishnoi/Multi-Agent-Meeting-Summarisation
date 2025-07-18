import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { 
  VideoIcon, 
  MailIcon, 
  MessageSquareIcon, 
  CalendarIcon,
  SearchIcon,
  PlayIcon,
  ChevronDownIcon
} from "lucide-react";

const Index = () => {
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
              <Button size="lg" className="text-lg px-8 py-6" asChild>
                <Link to="/login">Get Started for Free</Link>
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
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h3 className="text-lg font-medium text-muted-foreground mb-8">Works with:</h3>
          <div className="flex flex-wrap justify-center items-center gap-8">
            {integrations.map((integration, index) => (
              <div key={index} className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors">
                <span className="text-2xl">{integration.icon}</span>
                <span className="font-medium">{integration.name}</span>
              </div>
            ))}
            <div className="flex items-center space-x-2 text-muted-foreground">
              <span className="text-lg">+</span>
              <span className="font-medium">More</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;