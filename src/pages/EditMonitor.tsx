import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { KeyValueInput } from "@/components/dashboard/KeyValueInput";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import pb from "@/lib/pocketbase";
import { useAuth } from "@/contexts/AuthContext";
import type { Monitor, MonitorType, HttpMethod } from "@/types/monitor";

export default function EditMonitor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] = useState<MonitorType>("https");
  const [interval, setInterval] = useState("5");
  const [timeout, setTimeout] = useState("30");
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [expectedStatus, setExpectedStatus] = useState("200");
  const [headers, setHeaders] = useState<Array<{ key: string; value: string }>>([]);

  // Fetch monitor data
  const { data: monitor, isLoading } = useQuery({
    queryKey: ['monitor', id],
    queryFn: async () => {
      if (!id) throw new Error('Monitor ID is required');
      const record = await pb.collection('monitors').getOne(id);
      return record as unknown as Monitor;
    },
    enabled: !!id,
  });

  // Populate form when monitor data is loaded
  useEffect(() => {
    if (monitor) {
      setName(monitor.name);
      setUrl(monitor.url);
      setType(monitor.type);
      setInterval(monitor.interval.toString());
      setTimeout(monitor.timeout.toString());
      setMethod(monitor.method);
      setExpectedStatus(monitor.expectedStatus?.toString() || "200");
      setHeaders(monitor.headers || []);
    }
  }, [monitor]);

  const updateMonitor = useMutation({
    mutationFn: async (data: Partial<Monitor>) => {
      if (!id) throw new Error('Monitor ID is required');
      return await pb.collection('monitors').update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monitors'] });
      queryClient.invalidateQueries({ queryKey: ['monitor', id] });
      toast.success("Monitor updated successfully");
      navigate("/dashboard/monitors");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update monitor");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) {
      toast.error("You must be logged in");
      return;
    }

    const monitorData: Partial<Monitor> = {
      name,
      url,
      type,
      interval: parseInt(interval),
      timeout: parseInt(timeout),
      method,
      expectedStatus,
      headers: headers.length > 0 ? headers : undefined,
    };

    updateMonitor.mutate(monitorData);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!monitor) {
    return (
      <DashboardLayout>
        <Card className="p-6">
          <p className="text-center text-muted-foreground">Monitor not found</p>
          <Button onClick={() => navigate("/dashboard/monitors")} className="mt-4 mx-auto block">
            Back to Monitors
          </Button>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Monitor</h1>
          <p className="text-muted-foreground mt-2">
            Update your monitor configuration
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Monitor Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Monitor Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My Website"
                required
              />
            </div>

            {/* URL */}
            <div className="space-y-2">
              <Label htmlFor="url">URL *</Label>
              <Input
                id="url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                required
              />
            </div>

            {/* Type and Method */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="type">Type *</Label>
                <Select value={type} onValueChange={(value) => setType(value as MonitorType)}>
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="http">HTTP</SelectItem>
                    <SelectItem value="https">HTTPS</SelectItem>
                    <SelectItem value="ping">Ping</SelectItem>
                    <SelectItem value="port">Port</SelectItem>
                    <SelectItem value="keyword">Keyword</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="method">Method *</Label>
                <Select value={method} onValueChange={(value) => setMethod(value as HttpMethod)}>
                  <SelectTrigger id="method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="HEAD">HEAD</SelectItem>
                    <SelectItem value="OPTIONS">OPTIONS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Interval and Timeout */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="interval">Check Interval (minutes) *</Label>
                <Input
                  id="interval"
                  type="number"
                  min="1"
                  value={interval}
                  onChange={(e) => setInterval(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeout">Timeout (seconds) *</Label>
                <Input
                  id="timeout"
                  type="number"
                  min="1"
                  value={timeout}
                  onChange={(e) => setTimeout(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Expected Status */}
            <div className="space-y-2">
              <Label htmlFor="expectedStatus">Expected Status Code *</Label>
              <Input
                id="expectedStatus"
                type="number"
                value={expectedStatus}
                onChange={(e) => setExpectedStatus(e.target.value)}
                placeholder="200"
                required
              />
            </div>

            {/* Headers */}
            <div className="space-y-2">
              <Label>Custom Headers (optional)</Label>
              <KeyValueInput
                value={headers}
                onChange={setHeaders}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={updateMonitor.isPending}
                className="flex-1 sm:flex-none"
              >
                {updateMonitor.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Update Monitor
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard/monitors")}
                className="flex-1 sm:flex-none"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
}
