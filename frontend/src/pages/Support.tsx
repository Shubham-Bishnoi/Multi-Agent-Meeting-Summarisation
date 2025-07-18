import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link } from "react-router-dom";
import { 
  SendIcon, 
  UserIcon, 
  BotIcon,
  PhoneIcon,
  MailIcon,
  MessageCircleIcon,
  ClockIcon,
  CheckCircleIcon
} from "lucide-react";

interface ChatMessage {
  id: string;
  content: string;
  isBot: boolean;
  timestamp: Date;
}

const Support = () => {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      content: "Hello! I'm your InsightCopilot support assistant. How can I help you today?",
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: newMessage,
      isBot: false,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setNewMessage("");
    setIsTyping(true);

    // Simulate bot response
    setTimeout(() => {
      const botResponses = [
        "Thanks for reaching out! I'd be happy to help you with that question.",
        "Let me look into that for you. For account-related issues, I can connect you with our billing team.",
        "That's a great question about our AI features. Would you like me to schedule a demo call for you?",
        "I can help you troubleshoot that integration issue. What platform are you trying to connect?",
        "For technical support, I recommend checking our documentation first. Would you like me to send you the relevant links?"
      ];

      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: botResponses[Math.floor(Math.random() * botResponses.length)],
        isBot: true,
        timestamp: new Date()
      };

      setChatMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const supportOptions = [
    {
      icon: <MessageCircleIcon className="w-6 h-6" />,
      title: "Live Chat",
      description: "Get instant help from our support team",
      status: "Online",
      action: "Start Chat"
    },
    {
      icon: <MailIcon className="w-6 h-6" />,
      title: "Email Support",
      description: "Send us your questions via email",
      status: "24/7",
      action: "Send Email"
    },
    {
      icon: <PhoneIcon className="w-6 h-6" />,
      title: "Phone Support",
      description: "Talk to our experts directly",
      status: "Business Hours",
      action: "Schedule Call"
    }
  ];

  const faqs = [
    {
      question: "How does InsightCopilot integrate with my existing tools?",
      answer: "InsightCopilot seamlessly integrates with 50+ popular tools including Zoom, Microsoft Teams, Google Meet, Slack, and more through our native integrations."
    },
    {
      question: "Is my meeting data secure and private?",
      answer: "Yes, we use enterprise-grade security with SOC 2 compliance, end-to-end encryption, and strict data privacy policies. Your data is never shared with third parties."
    },
    {
      question: "Can I customize the AI summaries and insights?",
      answer: "Absolutely! You can customize summary formats, set specific focus areas, and train the AI to recognize your team's terminology and preferences."
    },
    {
      question: "What's included in the free plan?",
      answer: "The free plan includes 5 meeting transcriptions per month, basic summaries, and access to core features. No credit card required."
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
              <Link to="/about" className="hover:text-primary">About</Link>
              <Link to="/login" className="hover:text-primary">Login</Link>
              <Button asChild>
                <Link to="/login">Try for free!</Link>
              </Button>
            </div>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Support Options */}
          <div className="lg:col-span-1 space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-4">Get Help</h2>
              <p className="text-muted-foreground mb-6">
                Choose how you'd like to get support from our team.
              </p>
            </div>

            <div className="space-y-4">
              {supportOptions.map((option, index) => (
                <Card key={index} className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-0">
                    <div className="flex items-start space-x-4">
                      <div className="text-primary mt-1">{option.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{option.title}</h3>
                          <Badge variant={option.status === "Online" ? "default" : "secondary"} className="text-xs">
                            {option.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{option.description}</p>
                        <Button size="sm" variant="outline" className="w-full">
                          {option.action}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* FAQ Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Frequently Asked Questions</h3>
              {faqs.map((faq, index) => (
                <Card key={index} className="p-4">
                  <CardContent className="p-0">
                    <h4 className="font-medium mb-2">{faq.question}</h4>
                    <p className="text-sm text-muted-foreground">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Live Chat */}
          <div className="lg:col-span-2">
            <Card className="h-[600px] flex flex-col">
              <CardHeader className="border-b">
                <CardTitle className="flex items-center space-x-2">
                  <BotIcon className="w-5 h-5 text-primary" />
                  <span>Live Support Chat</span>
                  <Badge variant="default" className="ml-auto">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                    Online
                  </Badge>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col p-0">
                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {chatMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
                      >
                        <div className={`flex items-start space-x-2 max-w-[80%] ${message.isBot ? '' : 'flex-row-reverse space-x-reverse'}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${message.isBot ? 'bg-primary' : 'bg-secondary'}`}>
                            {message.isBot ? (
                              <BotIcon className="w-4 h-4 text-primary-foreground" />
                            ) : (
                              <UserIcon className="w-4 h-4 text-secondary-foreground" />
                            )}
                          </div>
                          <div className={`rounded-lg p-3 ${message.isBot ? 'bg-muted' : 'bg-primary text-primary-foreground'}`}>
                            <p className="text-sm">{message.content}</p>
                            <div className={`text-xs mt-1 ${message.isBot ? 'text-muted-foreground' : 'text-primary-foreground/70'}`}>
                              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="flex items-start space-x-2">
                          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                            <BotIcon className="w-4 h-4 text-primary-foreground" />
                          </div>
                          <div className="bg-muted rounded-lg p-3">
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>

                {/* Message Input */}
                <div className="border-t p-4">
                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-1"
                    />
                    <Button type="submit" size="icon">
                      <SendIcon className="w-4 h-4" />
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Support;