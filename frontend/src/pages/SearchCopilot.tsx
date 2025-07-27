import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { useState } from "react";
import { 
  SearchIcon,
  ArrowRightIcon,
  BrainIcon,
  MessageSquareIcon,
  ClockIcon,
  UsersIcon,
  FileTextIcon,
  TrendingUpIcon,
  ZapIcon,
  FilterIcon,
  TagIcon,
  CalendarIcon,
  PlayCircleIcon,
  DownloadIcon,
  ShareIcon
} from "lucide-react";

const SearchCopilot = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDemo, setActiveDemo] = useState(0);

  const searchExamples = [
    "What decisions were made in last week's product meeting?",
    "Show me all action items assigned to Sarah",
    "Find discussions about budget planning",
    "What are the key takeaways from Q4 reviews?",
    "Show me meetings where pricing was discussed"
  ];

  const demoQueries = [
    {
      query: "What were the main concerns about the new product launch?",
      results: [
        {
          type: "Meeting",
          title: "Product Launch Strategy - March 15",
          snippet: "The team expressed concerns about the timeline being too aggressive and potential resource constraints...",
          participants: ["Sarah Chen", "Mike Johnson", "Alex Rodriguez"],
          timestamp: "2 days ago",
          relevance: 95
        },
        {
          type: "Action Item",
          title: "Risk Assessment for Launch Timeline",
          snippet: "Assigned to Sarah Chen - Review and document potential risks associated with the accelerated launch schedule",
          participants: ["Sarah Chen"],
          timestamp: "3 days ago",
          relevance: 88
        }
      ]
    },
    {
      query: "Show me all decisions made about the marketing budget",
      results: [
        {
          type: "Decision",
          title: "Marketing Budget Allocation - Q2 2024",
          snippet: "Approved $150K increase for digital marketing campaigns, with focus on social media and content marketing...",
          participants: ["Jennifer Liu", "David Park", "Emma Wilson"],
          timestamp: "1 week ago",
          relevance: 92
        },
        {
          type: "Meeting",
          title: "Budget Review Committee - March 10",
          snippet: "Discussion on reallocating funds from traditional advertising to digital channels...",
          participants: ["Jennifer Liu", "David Park", "Emma Wilson", "Tom Anderson"],
          timestamp: "1 week ago",
          relevance: 85
        }
      ]
    }
  ];

  const features = [
    {
      icon: <BrainIcon className="w-8 h-8" />,
      title: "AI-Powered Understanding",
      description: "Our AI understands context, intent, and relationships between meetings, making search incredibly accurate.",
      benefits: ["Natural language queries", "Contextual understanding", "Semantic search", "Intent recognition"]
    },
    {
      icon: <FilterIcon className="w-8 h-8" />,
      title: "Advanced Filtering",
      description: "Filter by date, participants, meeting type, topics, decisions, and action items for precise results.",
      benefits: ["Date range filtering", "Participant search", "Topic categorization", "Content type filters"]
    },
    {
      icon: <ZapIcon className="w-8 h-8" />,
      title: "Instant Results",
      description: "Get relevant results in milliseconds across thousands of meetings and conversations.",
      benefits: ["Real-time indexing", "Fast retrieval", "Relevance ranking", "Smart suggestions"]
    },
    {
      icon: <TagIcon className="w-8 h-8" />,
      title: "Smart Categorization",
      description: "Automatically categorize and tag content for better organization and discoverability.",
      benefits: ["Auto-tagging", "Topic clustering", "Smart categories", "Custom labels"]
    }
  ];

  const useCases = [
    {
      title: "Executive Search",
      description: "Quickly find key decisions, strategic discussions, and important updates across all meetings.",
      icon: "👔",
      examples: ["What were the Q4 strategic priorities?", "Show me all board meeting decisions"]
    },
    {
      title: "Project Management",
      description: "Track project progress, find blockers, and identify action items across multiple meetings.",
      icon: "📊",
      examples: ["What are the current blockers for Project Alpha?", "Show me all action items for this sprint"]
    },
    {
      title: "Sales Intelligence",
      description: "Find customer feedback, deal discussions, and sales insights from client meetings.",
      icon: "💼",
      examples: ["What concerns did Acme Corp raise?", "Show me all pricing discussions"]
    },
    {
      title: "Knowledge Discovery",
      description: "Discover insights, patterns, and knowledge buried in your meeting history.",
      icon: "🔍",
      examples: ["What are common customer pain points?", "Show me innovation ideas from brainstorming"]
    }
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
              <Link to="/product" className="hover:text-primary transition-colors">Product</Link>
              <Link to="/integrations" className="hover:text-primary transition-colors">Integrations</Link>
              <Link to="/search-copilot" className="text-primary font-medium">Search Copilot</Link>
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
          <Badge variant="secondary" className="mb-4">AI-Powered Search</Badge>
          <h1 className="text-5xl lg:text-6xl font-bold mb-6">
            Find Anything from
            <span className="text-primary block">Any Meeting, Instantly</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            Search through all your meetings using natural language. Find decisions, action items, 
            discussions, and insights with AI that understands context and intent.
          </p>
          
          {/* Interactive Search Demo */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-6 h-6" />
              <Input
                type="text"
                placeholder="Try: 'What decisions were made about the product launch?'"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg border-2 border-primary/20 focus:border-primary"
              />
              <Button className="absolute right-2 top-2 h-10">
                <SearchIcon className="w-4 h-4" />
              </Button>
            </div>
            
            {/* Search Examples */}
            <div className="flex flex-wrap gap-2 mt-4 justify-center">
              {searchExamples.map((example, index) => (
                <button
                  key={index}
                  onClick={() => setSearchQuery(example)}
                  className="text-sm bg-muted hover:bg-muted/80 px-3 py-1 rounded-full transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8 py-6" asChild>
              <Link to="/login">
                Try Search Copilot
                <ArrowRightIcon className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6">
              <PlayCircleIcon className="w-4 h-4 mr-2" />
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Interactive Demo Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">See Search Copilot in Action</h2>
            <p className="text-lg text-muted-foreground">
              Click on the queries below to see how our AI understands and responds
            </p>
          </div>
          
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Query Selector */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold mb-4">Try These Queries:</h3>
                {demoQueries.map((demo, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveDemo(index)}
                    className={`w-full text-left p-4 rounded-lg border transition-all ${
                      activeDemo === index 
                        ? 'border-primary bg-primary/5 shadow-md' 
                        : 'border-border bg-background hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <SearchIcon className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="font-medium">{demo.query}</span>
                    </div>
                  </button>
                ))}
              </div>
              
              {/* Results Display */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold mb-4">Search Results:</h3>
                <div className="space-y-3">
                  {demoQueries[activeDemo].results.map((result, index) => (
                    <Card key={index} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{result.type}</Badge>
                            <span className="text-sm text-muted-foreground">{result.relevance}% match</span>
                          </div>
                          <span className="text-sm text-muted-foreground">{result.timestamp}</span>
                        </div>
                        <CardTitle className="text-lg">{result.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground mb-3">{result.snippet}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <UsersIcon className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {result.participants.join(", ")}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost">
                              <ShareIcon className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <DownloadIcon className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful Search Features</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Advanced AI capabilities that make finding information effortless and accurate
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="text-primary">{feature.icon}</div>
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {feature.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-center justify-center">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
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

      {/* Use Cases Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Perfect for Every Role</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Whether you're an executive, project manager, or team member, Search Copilot adapts to your needs
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {useCases.map((useCase, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader className="text-center">
                  <div className="text-4xl mb-4">{useCase.icon}</div>
                  <CardTitle className="text-xl">{useCase.title}</CardTitle>
                  <CardDescription className="text-base">{useCase.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm">Example Queries:</h4>
                    {useCase.examples.map((example, idx) => (
                      <div key={idx} className="bg-muted/50 p-3 rounded text-sm italic">
                        "{example}"
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">99.2%</div>
              <div className="text-muted-foreground">Search Accuracy</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">&lt;100ms</div>
              <div className="text-muted-foreground">Average Response Time</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">50+</div>
              <div className="text-muted-foreground">Languages Supported</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">∞</div>
              <div className="text-muted-foreground">Meeting History Depth</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Search Experience?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of teams who've revolutionized how they find and use meeting insights
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-6" asChild>
              <Link to="/login">
                Start Searching Now
                <ArrowRightIcon className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary" asChild>
              <Link to="/support">Schedule Demo</Link>
            </Button>
          </div>
          
          <p className="text-sm opacity-75 mt-4">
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

export default SearchCopilot;