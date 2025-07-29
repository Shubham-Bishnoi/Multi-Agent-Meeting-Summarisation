import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { 
  CreditCardIcon, 
  DownloadIcon, 
  CheckIcon,
  XIcon,
  TrendingUpIcon,
  UsersIcon,
  StarIcon,
  BuildingIcon,
  UserIcon
} from "lucide-react";

const Billing = () => {
  const [currentPlan, setCurrentPlan] = useState("free");
  const [memberInfo, setMemberInfo] = useState({
    memberFirm: "",
    location: "",
    serviceLine: "",
    department: "",
    role: "",
    experience: "",
    specialization: "",
    clientIndustries: "",
    additionalInfo: ""
  });
  const [memberInfoCompleted, setMemberInfoCompleted] = useState(false);

  const plans = [
    {
      id: "free",
      name: "Free",
      price: "$0",
      period: "forever",
      description: "Perfect for trying out KPMG AI",
      features: [
        "5 meeting transcriptions/month",
        "Basic summaries",
        "Limited integrations",
        "Email support"
      ],
      limitations: [
        "No advanced AI features",
        "Limited storage",
        "No team collaboration"
      ],
      popular: true
    },
    {
      id: "pro",
      name: "Pro",
      price: "$25",
      period: "per user/month",
      description: "Best for individuals and small teams",
      features: [
        "Unlimited transcriptions",
        "Advanced AI summaries",
        "All integrations",
        "Priority support",
        "Custom AI prompts",
        "Export capabilities"
      ],
      limitations: [],
      popular: false
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "Custom",
      period: "contact sales",
      description: "For large organizations with custom needs",
      features: [
        "Everything in Pro",
        "Advanced security & compliance",
        "Custom integrations",
        "Dedicated support",
        "SSO authentication",
        "Custom deployment"
      ],
      limitations: [],
      popular: false
    }
  ];

  const usage = {
    meetings: { used: 247, limit: 1000, percentage: 24.7 },
    storage: { used: 8.4, limit: 50, percentage: 16.8 },
    seats: { used: 12, limit: 15, percentage: 80 }
  };

  const billingHistory = [
    { date: "2024-01-01", amount: "$300.00", status: "Paid", invoice: "INV-2024-001" },
    { date: "2023-12-01", amount: "$300.00", status: "Paid", invoice: "INV-2023-012" },
    { date: "2023-11-01", amount: "$300.00", status: "Paid", invoice: "INV-2023-011" },
    { date: "2023-10-01", amount: "$275.00", status: "Paid", invoice: "INV-2023-010" }
  ];

  const handleUpgrade = (planId: string) => {
    setCurrentPlan(planId);
    toast({
      title: "Plan updated",
      description: `Successfully upgraded to ${plans.find(p => p.id === planId)?.name} plan.`,
    });
  };

  const handleDownloadInvoice = (invoice: string) => {
    toast({
      title: "Invoice downloaded",
      description: `Invoice ${invoice} has been downloaded.`,
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Billing & Subscription</h1>
        <p className="text-muted-foreground">Manage your subscription and billing information</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="member-info">Member Info</TabsTrigger>
          <TabsTrigger value="plans">Plans</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Current Plan */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Current Plan
                <Badge variant="default" className="bg-primary">
                  {plans.find(p => p.id === currentPlan)?.name}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold">$300.00</div>
                    <div className="text-muted-foreground">per month for 12 users</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Next billing: February 1, 2024</span>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline">Manage Subscription</Button>
                    <Button>Upgrade Plan</Button>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium">Quick Usage Overview</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Meetings this month</span>
                      <span>247 / 1,000</span>
                    </div>
                    <Progress value={24.7} className="h-2" />
                    
                    <div className="flex justify-between text-sm">
                      <span>Storage used</span>
                      <span>8.4 GB / 50 GB</span>
                    </div>
                    <Progress value={16.8} className="h-2" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CreditCardIcon className="w-5 h-5" />
                <span>Payment Method</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-8 bg-muted rounded flex items-center justify-center text-xs font-medium">
                    VISA
                  </div>
                  <div>
                    <div className="font-medium">•••• •••• •••• 4242</div>
                    <div className="text-sm text-muted-foreground">Expires 12/26</div>
                  </div>
                </div>
                <Button variant="outline">Update</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="member-info" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BuildingIcon className="w-5 h-5" />
                <span>KPMG Member Information</span>
              </CardTitle>
              <p className="text-muted-foreground">
                Please provide your KPMG member firm details to customize your experience
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="memberFirm">Member Firm *</Label>
                    <Select value={memberInfo.memberFirm} onValueChange={(value) => setMemberInfo({...memberInfo, memberFirm: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your member firm" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kpmg-us">KPMG US</SelectItem>
                        <SelectItem value="kpmg-uk">KPMG UK</SelectItem>
                        <SelectItem value="kpmg-canada">KPMG Canada</SelectItem>
                        <SelectItem value="kpmg-australia">KPMG Australia</SelectItem>
                        <SelectItem value="kpmg-germany">KPMG Germany</SelectItem>
                        <SelectItem value="kpmg-netherlands">KPMG Netherlands</SelectItem>
                        <SelectItem value="kpmg-india">KPMG India</SelectItem>
                        <SelectItem value="kpmg-china">KPMG China</SelectItem>
                        <SelectItem value="kpmg-japan">KPMG Japan</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Office Location *</Label>
                    <Input
                      id="location"
                      placeholder="e.g., New York, London, Toronto"
                      value={memberInfo.location}
                      onChange={(e) => setMemberInfo({...memberInfo, location: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="serviceLine">Service Line *</Label>
                    <Select value={memberInfo.serviceLine} onValueChange={(value) => setMemberInfo({...memberInfo, serviceLine: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your service line" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="audit">Audit</SelectItem>
                        <SelectItem value="tax">Tax</SelectItem>
                        <SelectItem value="advisory">Advisory</SelectItem>
                        <SelectItem value="consulting">Consulting</SelectItem>
                        <SelectItem value="deal-advisory">Deal Advisory</SelectItem>
                        <SelectItem value="risk-consulting">Risk Consulting</SelectItem>
                        <SelectItem value="technology">Technology</SelectItem>
                        <SelectItem value="legal">Legal</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Department/Practice Area</Label>
                    <Select value={memberInfo.department} onValueChange={(value) => setMemberInfo({...memberInfo, department: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="financial-audit">Financial Statement Audit</SelectItem>
                        <SelectItem value="technology-assurance">Technology Assurance</SelectItem>
                        <SelectItem value="sustainability-reporting">Sustainability Reporting</SelectItem>
                        <SelectItem value="business-tax">Business Tax Services</SelectItem>
                        <SelectItem value="international-tax">International Tax</SelectItem>
                        <SelectItem value="state-local-tax">State & Local Tax</SelectItem>
                        <SelectItem value="ma-tax">Mergers & Acquisitions Tax</SelectItem>
                        <SelectItem value="global-mobility">Global Mobility Services</SelectItem>
                        <SelectItem value="strategy">Strategy</SelectItem>
                        <SelectItem value="operations">Customer & Operations</SelectItem>
                        <SelectItem value="risk-services">Risk Services</SelectItem>
                        <SelectItem value="cybersecurity">Cybersecurity & Technology Risk</SelectItem>
                        <SelectItem value="finance-epm">Finance & Enterprise Performance Management</SelectItem>
                        <SelectItem value="transaction-services">Transaction Services</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="role">Current Role</Label>
                    <Select value={memberInfo.role} onValueChange={(value) => setMemberInfo({...memberInfo, role: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your role level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="partner">Partner</SelectItem>
                        <SelectItem value="principal">Principal</SelectItem>
                        <SelectItem value="director">Director</SelectItem>
                        <SelectItem value="senior-manager">Senior Manager</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="senior-associate">Senior Associate</SelectItem>
                        <SelectItem value="associate">Associate</SelectItem>
                        <SelectItem value="analyst">Analyst</SelectItem>
                        <SelectItem value="intern">Intern</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="experience">Years of Experience</Label>
                    <Select value={memberInfo.experience} onValueChange={(value) => setMemberInfo({...memberInfo, experience: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select experience level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0-2">0-2 years</SelectItem>
                        <SelectItem value="3-5">3-5 years</SelectItem>
                        <SelectItem value="6-10">6-10 years</SelectItem>
                        <SelectItem value="11-15">11-15 years</SelectItem>
                        <SelectItem value="16-20">16-20 years</SelectItem>
                        <SelectItem value="20+">20+ years</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="specialization">Area of Specialization</Label>
                    <Input
                      id="specialization"
                      placeholder="e.g., ESG, Digital Transformation, M&A"
                      value={memberInfo.specialization}
                      onChange={(e) => setMemberInfo({...memberInfo, specialization: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="clientIndustries">Primary Client Industries</Label>
                    <Input
                      id="clientIndustries"
                      placeholder="e.g., Financial Services, Healthcare, Technology"
                      value={memberInfo.clientIndustries}
                      onChange={(e) => setMemberInfo({...memberInfo, clientIndustries: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="additionalInfo">Additional Information</Label>
                <Textarea
                  id="additionalInfo"
                  placeholder="Any additional information about your role, projects, or specific needs..."
                  value={memberInfo.additionalInfo}
                  onChange={(e) => setMemberInfo({...memberInfo, additionalInfo: e.target.value})}
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setMemberInfo({
                  memberFirm: "",
                  location: "",
                  serviceLine: "",
                  department: "",
                  role: "",
                  experience: "",
                  specialization: "",
                  clientIndustries: "",
                  additionalInfo: ""
                })}>
                  Clear Form
                </Button>
                <Button onClick={() => {
                  // Check if required fields are filled
                  if (memberInfo.memberFirm && memberInfo.location && memberInfo.serviceLine) {
                    setMemberInfoCompleted(true);
                    toast({
                      title: "Member information saved",
                      description: "Your KPMG member information has been updated successfully. Your Free plan is now active!",
                    });
                  } else {
                    toast({
                      title: "Required fields missing",
                      description: "Please fill in Member Firm, Office Location, and Service Line to activate your plan.",
                      variant: "destructive"
                    });
                  }
                }}>
                  Save Information
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <Card key={plan.id} className={`relative ${plan.popular ? 'border-purple-500 shadow-lg ring-2 ring-purple-500/20' : ''}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1">
                      <StarIcon className="w-3 h-3 mr-1" />
                      Recommended
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="space-y-2">
                    <div className="text-3xl font-bold">{plan.price}</div>
                    <div className="text-sm text-muted-foreground">{plan.period}</div>
                  </div>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <CheckIcon className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                    {plan.limitations.map((limitation, index) => (
                      <div key={index} className="flex items-center space-x-2 opacity-60">
                        <XIcon className="w-4 h-4 text-red-500 flex-shrink-0" />
                        <span className="text-sm">{limitation}</span>
                      </div>
                    ))}
                  </div>
                  
                  <Button 
                    className={`w-full ${plan.popular && currentPlan !== plan.id ? 'bg-purple-500 hover:bg-purple-600 text-white' : ''}`}
                    variant={currentPlan === plan.id ? "secondary" : (plan.popular ? "default" : "default")}
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={currentPlan === plan.id}
                  >
                    {currentPlan === plan.id ? "Current Plan" : `Upgrade to ${plan.name}`}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="usage" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Meetings</CardTitle>
                <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{usage.meetings.used}</div>
                <p className="text-xs text-muted-foreground">
                  of {usage.meetings.limit} this month
                </p>
                <Progress value={usage.meetings.percentage} className="mt-3" />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Storage</CardTitle>
                <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{usage.storage.used} GB</div>
                <p className="text-xs text-muted-foreground">
                  of {usage.storage.limit} GB used
                </p>
                <Progress value={usage.storage.percentage} className="mt-3" />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Team Seats</CardTitle>
                <UsersIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{usage.seats.used}</div>
                <p className="text-xs text-muted-foreground">
                  of {usage.seats.limit} seats used
                </p>
                <Progress value={usage.seats.percentage} className="mt-3" />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Usage Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  Your usage has increased by 23% compared to last month. Consider upgrading if you're approaching your limits.
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-lg font-bold">247</div>
                    <div className="text-sm text-muted-foreground">This Month</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-lg font-bold">201</div>
                    <div className="text-sm text-muted-foreground">Last Month</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-lg font-bold">+23%</div>
                    <div className="text-sm text-muted-foreground">Growth</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-lg font-bold">753</div>
                    <div className="text-sm text-muted-foreground">Remaining</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Billing History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {billingHistory.map((bill, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b last:border-b-0">
                    <div className="flex items-center space-x-4">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div>
                        <div className="font-medium">{bill.invoice}</div>
                        <div className="text-sm text-muted-foreground">{bill.date}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-medium">{bill.amount}</div>
                        <Badge variant="secondary" className="text-xs">
                          {bill.status}
                        </Badge>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDownloadInvoice(bill.invoice)}
                      >
                        <DownloadIcon className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Billing;