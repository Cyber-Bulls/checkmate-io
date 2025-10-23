import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, ExternalLink, MoreVertical, Copy, FileText } from "lucide-react";
import { CreateStatusPageModal } from "@/components/dashboard/CreateStatusPageModal";
import { toast } from "sonner";

// Mock data
const mockStatusPages = [
  {
    id: "1",
    name: "Main Website Status",
    slug: "main-status",
    description: "Public status page for our main website and services",
    monitorCount: 5,
    public: true,
    subscribers: 234,
  },
  {
    id: "2",
    name: "API Status",
    slug: "api-status",
    description: "Status page for our API endpoints",
    monitorCount: 8,
    public: true,
    subscribers: 89,
  },
];

export default function StatusPages() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [statusPages] = useState(mockStatusPages);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleCopyUrl = (slug: string) => {
    const url = `${window.location.origin}/status/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success("URL copied to clipboard");
  };

  const handleVisit = (slug: string) => {
    window.open(`/status/${slug}`, "_blank");
  };

  const handleEdit = () => {
    toast.info("Edit status page (coming soon)");
  };

  const handleDelete = () => {
    toast.success("Status page deleted");
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingState />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Status Pages</h1>
            <p className="text-muted-foreground mt-2">
              Create public status pages to keep your users informed
            </p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            Create Status Page
          </Button>
        </div>

        {/* Status Pages List */}
        {statusPages.length > 0 ? (
          <div className="grid gap-4">
            {statusPages.map((page) => (
              <Card key={page.id} className="p-6 hover-scale transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{page.name}</h3>
                      {page.public && (
                        <Badge variant="outline" className="border-status-up text-status-up">
                          Public
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground mb-4">{page.description}</p>

                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                      <span>{page.monitorCount} monitors</span>
                      <span>•</span>
                      <span>{page.subscribers} subscribers</span>
                    </div>

                    <div className="flex items-center gap-2 mt-4 p-3 bg-muted rounded-md">
                      <code className="text-sm flex-1 truncate">
                        {window.location.origin}/status/{page.slug}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyUrl(page.slug)}
                        className="flex-shrink-0"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleVisit(page.slug)}
                        className="flex-shrink-0"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleVisit(page.slug)}>
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Visit Page
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleEdit}>Edit</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleCopyUrl(page.slug)}>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy URL
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FileText}
            title="No status pages yet"
            description="Create a public status page to keep your users informed about your service status"
            action={{
              label: "Create Status Page",
              onClick: () => setIsCreateModalOpen(true)
            }}
          />
        )}

        <CreateStatusPageModal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen} />
      </div>
    </DashboardLayout>
  );
}
