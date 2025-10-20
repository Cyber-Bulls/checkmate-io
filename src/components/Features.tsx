import { Card } from "@/components/ui/card";
import {
  Activity,
  Bell,
  Globe,
  Lock,
  TrendingUp,
  Zap,
  Mail,
  MessageSquare,
  Phone,
  Clock,
  Shield,
  BarChart3,
} from "lucide-react";

const features = [
  {
    icon: Activity,
    title: "HTTP/HTTPS Monitoring",
    description: "Monitor website uptime, response times, and status codes in real-time.",
  },
  {
    icon: Bell,
    title: "Multi-Channel Alerts",
    description: "Get instant alerts via Telegram, Email, WhatsApp, SMS, Slack, and Discord.",
  },
  {
    icon: Globe,
    title: "Multi-Region Checks",
    description: "Monitor from multiple regions (India, EU, US) for global coverage.",
  },
  {
    icon: Lock,
    title: "SSL/TLS Monitoring",
    description: "Track SSL certificate expiry and get notified before certificates expire.",
  },
  {
    icon: TrendingUp,
    title: "Performance Analytics",
    description: "Detailed uptime stats, response time graphs, and historical data.",
  },
  {
    icon: Zap,
    title: "Fast 1-Min Intervals",
    description: "Get notified within 60 seconds of any downtime or performance issues.",
  },
  {
    icon: MessageSquare,
    title: "Keyword Monitoring",
    description: "Validate page content by checking for specific keywords or text.",
  },
  {
    icon: Shield,
    title: "Public Status Pages",
    description: "Share real-time status with your users via branded status pages.",
  },
  {
    icon: BarChart3,
    title: "Uptime Reports",
    description: "Weekly and monthly reports with uptime percentage and incidents.",
  },
  {
    icon: Clock,
    title: "Cron Job Monitoring",
    description: "Monitor scheduled tasks and get alerts if they fail to run.",
  },
  {
    icon: Phone,
    title: "API Monitoring",
    description: "Monitor REST APIs, GraphQL endpoints, and validate JSON responses.",
  },
  {
    icon: Mail,
    title: "Team Collaboration",
    description: "Invite team members, share monitors, and manage access control.",
  },
];

export const Features = () => {
  return (
    <section className="py-24 px-4 bg-secondary/30">
      <div className="container mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Everything You Need to
            <span className="bg-gradient-primary bg-clip-text text-transparent"> Stay Online</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Comprehensive monitoring features designed for developers, startups, and enterprises.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={index}
                className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border bg-card"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
