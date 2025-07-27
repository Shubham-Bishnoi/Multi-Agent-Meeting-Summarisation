import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { 
  ArrowRightIcon,
  UsersIcon,
  TargetIcon,
  HeartIcon,
  TrophyIcon,
  GlobeIcon,
  ShieldIcon,
  ZapIcon,
  BrainIcon,
  RocketIcon,
  StarIcon,
  LinkedinIcon,
  TwitterIcon,
  GithubIcon
} from "lucide-react";

const About = () => {
  const values = [
    {
      icon: <BrainIcon className="w-8 h-8" />,
      title: "AI-First Innovation",
      description: "We believe AI should augment human intelligence, not replace it. Our technology empowers teams to focus on what matters most."
    },
    {
      icon: <UsersIcon className="w-8 h-8" />,
      title: "Customer Obsession",
      description: "Every feature we build starts with understanding our customers' real challenges and designing solutions that truly help."
    },
    {
      icon: <ShieldIcon className="w-8 h-8" />,
      title: "Privacy & Security",
      description: "Your data is yours. We implement the highest security standards and never use your data to train our models."
    },
    {
      icon: <RocketIcon className="w-8 h-8" />,
      title: "Continuous Innovation",
      description: "We're constantly pushing the boundaries of what's possible with AI to deliver cutting-edge meeting intelligence."
    }
  ];

  const team = [
    {
      name: "Sarah Chen",
      role: "CEO & Co-Founder",
      bio: "Former VP of AI at Microsoft. PhD in Computer Science from Stanford. Passionate about making AI accessible to everyone.",
      image: "👩‍💼",
      social: {
        linkedin: "#",
        twitter: "#"
      }
    },
    {
      name: "Michael Rodriguez",
      role: "CTO & Co-Founder",
      bio: "Ex-Google AI researcher with 10+ years in machine learning. Led teams that built large-scale AI systems.",
      image: "👨‍💻",
      social: {
        linkedin: "#",
        github: "#"
      }
    },
    {
      name: "Emily Johnson",
      role: "Head of Product",
      bio: "Former product leader at Slack and Zoom. Expert in building products that teams love to use every day.",
      image: "👩‍🎨",
      social: {
        linkedin: "#",
        twitter: "#"
      }
    },
    {
      name: "David Park",
      role: "Head of Engineering",
      bio: "Previously at Apple and Tesla. Specializes in building scalable, reliable systems that handle millions of users.",
      image: "👨‍🔧",
      social: {
        linkedin: "#",
        github: "#"
      }
    }
  ];

  const milestones = [
    {
      year: "2022",
      title: "Company Founded",
      description: "KPMG AI was founded with a mission to transform how teams capture and use meeting insights."
    },
    {
      year: "2023",
      title: "First 1,000 Users",
      description: "Reached our first milestone of 1,000 active users across 100+ companies worldwide."
    },
    {
      year: "2023",
      title: "Series A Funding",
      description: "Raised $15M Series A led by Andreessen Horowitz to accelerate product development."
    },
    {
      year: "2024",
      title: "AI Breakthrough",
      description: "Launched our advanced AI search capabilities, revolutionizing how teams find meeting insights."
    },
    {
      year: "2024",
      title: "Global Expansion",
      description: "Expanded to serve customers in 50+ countries with multi-language support."
    }
  ];

  const stats = [
    { number: "10,000+", label: "Active Users" },
    { number: "500+", label: "Companies" },
    { number: "1M+", label: "Meetings Processed" },
    { number: "50+", label: "Countries" }
  ];

  const investors = [
    { name: "Andreessen Horowitz", logo: "🏛️" },
    { name: "Sequoia Capital", logo: "🌲" },
    { name: "Google Ventures", logo: "🔍" },
    { name: "Salesforce Ventures", logo: "☁️" }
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
              <Link to="/search-copilot" className="hover:text-primary transition-colors">Search Copilot</Link>
              <Link to="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
              <Link to="/about" className="text-primary font-medium">About</Link>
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
          <Badge variant="secondary" className="mb-4">Our Story</Badge>
          <h1 className="text-5xl lg:text-6xl font-bold mb-6">
            Building the Future of
            <span className="text-primary block">Meeting Intelligence</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            We're on a mission to help teams capture, understand, and act on the insights hidden 
            in their conversations. Every meeting should drive meaningful progress.
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index}>
                <div className="text-4xl font-bold text-primary mb-2">{stat.number}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <TargetIcon className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-4xl font-bold mb-6">Our Mission</h2>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8">
              Too many great ideas, important decisions, and actionable insights get lost in the chaos of daily meetings. 
              We believe that every conversation has the potential to drive meaningful progress, but only if teams can 
              effectively capture, understand, and act on what matters most.
            </p>
            <p className="text-xl text-muted-foreground leading-relaxed">
              KPMG AI transforms meetings from time sinks into strategic assets, helping teams work smarter, 
              make better decisions, and achieve their goals faster.
            </p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Our Values</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="text-primary">{value.icon}</div>
                  </div>
                  <CardTitle className="text-xl">{value.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Our Journey</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Key milestones in our mission to transform meeting intelligence
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              {milestones.map((milestone, index) => (
                <div key={index} className="flex gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">
                      {milestone.year.slice(-2)}
                    </div>
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-xl font-semibold mb-2">{milestone.title}</h3>
                    <p className="text-muted-foreground">{milestone.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Meet Our Team</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Passionate experts from leading tech companies, united by a vision to revolutionize how teams work
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {team.map((member, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="text-6xl mb-4">{member.image}</div>
                  <CardTitle className="text-xl">{member.name}</CardTitle>
                  <CardDescription className="text-primary font-medium">{member.role}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{member.bio}</p>
                  <div className="flex justify-center gap-2">
                    {member.social.linkedin && (
                      <Button size="sm" variant="ghost" asChild>
                        <a href={member.social.linkedin} target="_blank" rel="noopener noreferrer">
                          <LinkedinIcon className="w-4 h-4" />
                        </a>
                      </Button>
                    )}
                    {member.social.twitter && (
                      <Button size="sm" variant="ghost" asChild>
                        <a href={member.social.twitter} target="_blank" rel="noopener noreferrer">
                          <TwitterIcon className="w-4 h-4" />
                        </a>
                      </Button>
                    )}
                    {member.social.github && (
                      <Button size="sm" variant="ghost" asChild>
                        <a href={member.social.github} target="_blank" rel="noopener noreferrer">
                          <GithubIcon className="w-4 h-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Investors Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Backed by Leading Investors</h2>
            <p className="text-lg text-muted-foreground">
              Supported by world-class investors who believe in our vision
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center items-center gap-8 max-w-4xl mx-auto">
            {investors.map((investor, index) => (
              <div key={index} className="flex items-center gap-3 text-lg font-medium text-muted-foreground">
                <span className="text-2xl">{investor.logo}</span>
                {investor.name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Careers Section */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <div className="w-16 h-16 bg-primary-foreground/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <HeartIcon className="w-8 h-8" />
          </div>
          <h2 className="text-4xl font-bold mb-4">Join Our Mission</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            We're always looking for passionate people who want to help shape the future of work. 
            Come build something amazing with us.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-6" asChild>
              <Link to="/">
                View Open Positions
                <ArrowRightIcon className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary" asChild>
              <Link to="/support">Get in Touch</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold mb-4">Let's Connect</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Have questions about KPMG AI? Want to learn more about our mission? 
              We'd love to hear from you.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="text-center">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <UsersIcon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Sales</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">Ready to transform your meetings?</p>
                  <Button asChild>
                    <Link to="/support">Contact Sales</Link>
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="text-center">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HeartIcon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Support</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">Need help with your account?</p>
                  <Button variant="outline" asChild>
                    <Link to="/">Get Support</Link>
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="text-center">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <GlobeIcon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Press</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">Media inquiries and press kit</p>
                  <Button variant="outline" asChild>
                    <Link to="/">Press Kit</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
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

export default About;