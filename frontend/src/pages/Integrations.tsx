import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { useState } from "react";
import { 
  SearchIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  VideoIcon,
  MailIcon,
  MessageSquareIcon,
  CalendarIcon,
  FileTextIcon,
  UsersIcon,
  BarChart3Icon,
  DatabaseIcon,
  CloudIcon,
  ZapIcon
} from "lucide-react";

const Integrations = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const integrationCategories = [
    {
      title: "Video Conferencing",
      icon: <VideoIcon className="w-6 h-6" />,
      integrations: [
        {
          name: "Zoom",
          description: "Automatically join and record Zoom meetings with AI transcription",
          logo: "🎥",
          status: "Available",
          features: ["Auto-join meetings", "Real-time transcription", "Recording", "Breakout room support"]
        },
        {
          name: "Google Meet",
          description: "Seamless integration with Google Meet for automatic meeting capture",
          logo: "📹",
          status: "Available",
          features: ["Calendar integration", "Auto-transcription", "Meeting summaries", "Action item extraction"]
        },
        {
          name: "Microsoft Teams",
          description: "Native Teams integration for enterprise organizations",
          logo: "📊",
          status: "Available",
          features: ["Teams bot", "Channel integration", "Meeting recordings", "Compliance features"]
        },
        {
          name: "Webex",
          description: "Enterprise-grade integration with Cisco Webex",
          logo: "🌐",
          status: "Coming Soon",
          features: ["Enterprise SSO", "Advanced security", "Custom branding", "API access"]
        }
      ]
    },
    {
      title: "Communication",
      icon: <MessageSquareIcon className="w-6 h-6" />,
      integrations: [
        {
          name: "Slack",
          description: "Share meeting summaries and action items directly in Slack",
          logo: "💬",
          status: "Available",
          features: ["Channel notifications", "Summary sharing", "Action item tracking", "Bot commands"]
        },
        {
          name: "Microsoft Teams Chat",
          description: "Integrate with Teams chat for seamless collaboration",
          logo: "💬",
          status: "Available",
          features: ["Chat integration", "File sharing", "Mention notifications", "Thread summaries"]
        },
        {
          name: "Discord",
          description: "Perfect for remote teams using Discord for communication",
          logo: "🎮",
          status: "Beta",
          features: ["Voice channel recording", "Server integration", "Role-based access", "Custom commands"]
        }
      ]
    },
    {
      title: "Email & Calendar",
      icon: <MailIcon className="w-6 h-6" />,
      integrations: [
        {
          name: "Gmail",
          description: "Send meeting summaries and follow-ups via Gmail",
          logo: "📧",
          status: "Available",
          features: ["Email summaries", "Calendar sync", "Auto-follow-ups", "Template customization"]
        },
        {
          name: "Outlook",
          description: "Full integration with Microsoft Outlook and Exchange",
          logo: "📮",
          status: "Available",
          features: ["Calendar integration", "Email automation", "Meeting invites", "Contact sync"]
        },
        {
          name: "Google Calendar",
          description: "Automatic meeting detection and scheduling integration",
          logo: "📅",
          status: "Available",
          features: ["Auto-join meetings", "Schedule optimization", "Conflict detection", "Time zone support"]
        },
        {
          name: "Calendly",
          description: "Streamline scheduled meetings with automatic AI assistance",
          logo: "📆",
          status: "Available",
          features: ["Booking integration", "Pre-meeting prep", "Follow-up automation", "Analytics"]
        }
      ]
    },
    {
      title: "CRM & Sales",
      icon: <BarChart3Icon className="w-6 h-6" />,
      integrations: [
        {
          name: "Salesforce",
          description: "Sync meeting insights directly to Salesforce records",
          logo: "☁️",
          status: "Available",
          features: ["Contact sync", "Opportunity updates", "Activity logging", "Custom fields"]
        },
        {
          name: "HubSpot",
          description: "Automatically log meetings and update contact records",
          logo: "🎯",
          status: "Available",
          features: ["Deal tracking", "Contact enrichment", "Pipeline updates", "Revenue attribution"]
        },
        {
          name: "Pipedrive",
          description: "Keep your sales pipeline updated with meeting insights",
          logo: "📈",
          status: "Available",
          features: ["Deal progression", "Activity tracking", "Follow-up reminders", "Performance metrics"]
        },
        {
          name: "Copper",
          description: "Native Google Workspace CRM integration",
          logo: "🔶",
          status: "Coming Soon",
          features: ["Google integration", "Contact management", "Deal tracking", "Team collaboration"]
        }
      ]
    },
    {
      title: "Project Management",
      icon: <CheckCircleIcon className="w-6 h-6" />,
      integrations: [
        {
          name: "Jira",
          description: "Convert meeting action items into Jira tickets automatically",
          logo: "🔷",
          status: "Available",
          features: ["Ticket creation", "Sprint planning", "Bug tracking", "Project updates"]
        },
        {
          name: "Asana",
          description: "Transform meeting decisions into actionable Asana tasks",
          logo: "🎯",
          status: "Available",
          features: ["Task creation", "Project tracking", "Team assignments", "Progress updates"]
        },
        {
          name: "Trello",
          description: "Add meeting outcomes to your Trello boards seamlessly",
          logo: "📋",
          status: "Available",
          features: ["Card creation", "Board updates", "Checklist items", "Due date tracking"]
        },
        {
          name: "Monday.com",
          description: "Sync meeting insights with your Monday.com workflows",
          logo: "📊",
          status: "Beta",
          features: ["Workflow automation", "Status updates", "Timeline tracking", "Resource planning"]
        }
      ]
    },
    {
      title: "Documentation",
      icon: <FileTextIcon className="w-6 h-6" />,
      integrations: [
        {
          name: "Notion",
          description: "Save meeting notes and summaries directly to Notion pages",
          logo: "📝",
          status: "Available",
          features: ["Page creation", "Database updates", "Template support", "Rich formatting"]
        },
        {
          name: "Confluence",
          description: "Document meeting outcomes in your Confluence knowledge base",
          logo: "📄",
          status: "Available",
          features: ["Page creation", "Space organization", "Version control", "Team collaboration"]
        },
        {
          name: "OneNote",
          description: "Integrate with Microsoft OneNote for comprehensive note-taking",
          logo: "📓",
          status: "Available",
          features: ["Section organization", "Rich media support", "Cross-device sync", "Search functionality"]
        },
        {
          name: "Obsidian",
          description: "Connect meeting insights to your personal knowledge graph",
          logo: "🧠",
          status: "Coming Soon",
          features: ["Graph connections", "Markdown support", "Plugin ecosystem", "Local storage"]
        }
      ]
    }
  ];

  const filteredCategories = integrationCategories.map(category => ({
    ...category,
    integrations: category.integrations.filter(integration =>
      integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      integration.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.integrations.length > 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Available":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Available</Badge>;
      case "Beta":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Beta</Badge>;
      case "Coming Soon":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Coming Soon</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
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
              <Link to="/integrations" className="text-primary font-medium">Integrations</Link>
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
          <Badge variant="secondary" className="mb-4">200+ Integrations</Badge>
          <h1 className="text-5xl lg:text-6xl font-bold mb-6">
            Connect KPMG AI to
            <span className="text-primary block">Your Favorite Tools</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            Seamlessly integrate with the tools you already use. From video conferencing to project management, 
            KPMG AI works where you work.
          </p>
          
          {/* Search */}
          <div className="max-w-md mx-auto mb-8">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder="Search integrations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-12 text-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {filteredCategories.map((category, categoryIndex) => (
            <div key={categoryIndex} className="mb-16">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  {category.icon}
                </div>
                <h2 className="text-3xl font-bold">{category.title}</h2>
                <Badge variant="outline">{category.integrations.length} integrations</Badge>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.integrations.map((integration, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{integration.logo}</span>
                          <div>
                            <CardTitle className="text-lg">{integration.name}</CardTitle>
                            {getStatusBadge(integration.status)}
                          </div>
                        </div>
                      </div>
                      <CardDescription className="text-base">{integration.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 mb-4">
                        {integration.features.slice(0, 3).map((feature, idx) => (
                          <div key={idx} className="flex items-center text-sm">
                            <CheckCircleIcon className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                            {feature}
                          </div>
                        ))}
                        {integration.features.length > 3 && (
                          <div className="text-sm text-muted-foreground">
                            +{integration.features.length - 3} more features
                          </div>
                        )}
                      </div>
                      
                      {integration.status === "Available" ? (
                        <Button className="w-full" asChild>
                          <Link to="/login">
                            Connect {integration.name}
                            <ArrowRightIcon className="w-4 h-4 ml-2" />
                          </Link>
                        </Button>
                      ) : (
                        <Button variant="outline" className="w-full" disabled>
                          {integration.status}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* API Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <ZapIcon className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-4xl font-bold mb-4">Need a Custom Integration?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Use our powerful API to build custom integrations or request a new integration for your favorite tool.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="outline" asChild>
                <Link to="/">
                  View API Documentation
                  <ArrowRightIcon className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button size="lg" asChild>
                <Link to="/support">
                  Request Integration
                  <ArrowRightIcon className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Connect Your Tools?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Start using KPMG AI with your existing workflow today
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

export default Integrations;