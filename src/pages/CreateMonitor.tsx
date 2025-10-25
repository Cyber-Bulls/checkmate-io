import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { useCreateMonitor } from "@/hooks/useMonitors";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KeyValueInput } from "@/components/dashboard/KeyValueInput";
import { toast } from "sonner";

const monitorSchema = z.object({
  name: z.string().min(1, "Monitor name is required").max(100),
  url: z.string().url("Must be a valid URL"),
  type: z.enum(["http", "https", "ping", "port", "keyword"]),
  interval: z.enum(["1", "5", "10", "30", "60"]),
  method: z.enum(["GET", "POST", "HEAD", "OPTIONS"]),
  expectedStatus: z.string().default("200"),
  timeout: z.string().default("30"),
  headers: z.array(z.object({ 
    key: z.string(), 
    value: z.string() 
  })).default([]),
  body: z.string().optional(),
  keyword: z.string().optional(),
  sslCheck: z.boolean().default(true),
  sslExpiryDays: z.string().default("30"),
});

type MonitorFormValues = z.infer<typeof monitorSchema>;

export default function CreateMonitor() {
  const navigate = useNavigate();
  const createMonitor = useCreateMonitor();

  const form = useForm<MonitorFormValues>({
    resolver: zodResolver(monitorSchema),
    defaultValues: {
      name: "",
      url: "",
      type: "https",
      interval: "5",
      method: "GET",
      expectedStatus: "200",
      timeout: "30",
      headers: [],
      body: "",
      keyword: "",
      sslCheck: true,
      sslExpiryDays: "30",
    },
  });

  const onSubmit = async (data: MonitorFormValues) => {
    const monitorData = {
      name: data.name,
      url: data.url,
      type: data.type,
      interval: parseInt(data.interval),
      method: data.method,
      expectedStatus: data.expectedStatus,
      timeout: parseInt(data.timeout),
      headers: data.headers.filter(h => h.key && h.value) as Array<{ key: string; value: string }>,
      body: data.body,
      keyword: data.keyword,
      sslCheck: data.sslCheck,
      sslExpiryDays: parseInt(data.sslExpiryDays),
    };

    createMonitor.mutate(monitorData, {
      onSuccess: () => {
        navigate("/dashboard/monitors");
      },
    });
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/dashboard/monitors")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Create Monitor</h1>
            <p className="text-muted-foreground">
              Set up a new endpoint to monitor
            </p>
          </div>
        </div>

        {/* Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="config">Configuration</TabsTrigger>
                <TabsTrigger value="advanced">Advanced</TabsTrigger>
              </TabsList>

              {/* Basic Info Tab */}
              <TabsContent value="basic" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>
                      Enter the basic details for your monitor
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Monitor Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Website Homepage" {...field} />
                          </FormControl>
                          <FormDescription>
                            A friendly name to identify this monitor
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="url"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>URL to Monitor</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://example.com"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            The full URL of the endpoint to monitor
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Monitor Type</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="http">HTTP</SelectItem>
                              <SelectItem value="https">HTTPS</SelectItem>
                              <SelectItem value="ping">Ping</SelectItem>
                              <SelectItem value="port">Port</SelectItem>
                              <SelectItem value="keyword">Keyword</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Configuration Tab */}
              <TabsContent value="config" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Monitor Configuration</CardTitle>
                    <CardDescription>
                      Configure how the monitor should check your endpoint
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="interval"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Check Interval</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select interval" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">Every 1 minute</SelectItem>
                              <SelectItem value="5">Every 5 minutes</SelectItem>
                              <SelectItem value="10">Every 10 minutes</SelectItem>
                              <SelectItem value="30">Every 30 minutes</SelectItem>
                              <SelectItem value="60">Every hour</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="method"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>HTTP Method</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select method" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="GET">GET</SelectItem>
                              <SelectItem value="POST">POST</SelectItem>
                              <SelectItem value="HEAD">HEAD</SelectItem>
                              <SelectItem value="OPTIONS">OPTIONS</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="expectedStatus"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Expected Status Code</FormLabel>
                          <FormControl>
                            <Input placeholder="200" {...field} />
                          </FormControl>
                          <FormDescription>
                            The HTTP status code that indicates success
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="timeout"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Timeout (seconds)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="30" {...field} />
                          </FormControl>
                          <FormDescription>
                            Maximum time to wait for a response
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Advanced Tab */}
              <TabsContent value="advanced" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Advanced Settings</CardTitle>
                    <CardDescription>
                      Optional advanced configuration
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="headers"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Request Headers</FormLabel>
                          <FormControl>
                            <KeyValueInput
                              value={field.value}
                              onChange={field.onChange}
                            />
                          </FormControl>
                          <FormDescription>
                            Custom HTTP headers to send with the request
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="body"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Request Body</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Request body for POST requests"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Body content for POST requests (JSON format)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="keyword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Keyword to Check</FormLabel>
                          <FormControl>
                            <Input placeholder="Success" {...field} />
                          </FormControl>
                          <FormDescription>
                            Optional keyword to search for in the response
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="sslCheck"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">
                              SSL Certificate Check
                            </FormLabel>
                            <FormDescription>
                              Monitor SSL certificate validity
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    {form.watch("sslCheck") && (
                      <FormField
                        control={form.control}
                        name="sslExpiryDays"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>SSL Expiry Warning (days)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="30"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Alert when SSL certificate expires within this many days
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard/monitors")}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMonitor.isPending}>
                {createMonitor.isPending ? "Creating..." : "Create Monitor"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </DashboardLayout>
  );
}
