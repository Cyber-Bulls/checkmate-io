import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateStatusPage } from "@/hooks/useStatusPages";
import { useMonitors } from "@/hooks/useMonitors";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

const statusPageSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(50, "Slug is too long")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  description: z.string().max(500, "Description is too long").optional(),
  public: z.boolean().default(true),
  monitors: z.array(z.string()).optional(),
});

type StatusPageFormValues = z.infer<typeof statusPageSchema>;

interface CreateStatusPageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateStatusPageModal = ({ open, onOpenChange }: CreateStatusPageModalProps) => {
  const createStatusPage = useCreateStatusPage();
  const { data: monitors = [] } = useMonitors();
  
  const form = useForm<StatusPageFormValues>({
    resolver: zodResolver(statusPageSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      public: true,
      monitors: [],
    },
  });

  // Auto-generate slug from name
  const handleNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .substring(0, 50);
    form.setValue("slug", slug);
  };

  const onSubmit = (data: StatusPageFormValues) => {
    const statusPageData = {
      name: data.name,
      slug: data.slug,
      description: data.description || "",
      isPublic: data.public,
      monitors: data.monitors || [],
    };
    
    createStatusPage.mutate(statusPageData, {
      onSuccess: () => {
        onOpenChange(false);
        form.reset();
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Status Page</DialogTitle>
          <DialogDescription>
            Create a public status page to keep your users informed about your services
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status Page Name*</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Main Website Status"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        handleNameChange(e.target.value);
                      }}
                    />
                  </FormControl>
                  <FormDescription>A descriptive name for your status page</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL Slug*</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">/status/</span>
                      <Input placeholder="main-status" {...field} />
                    </div>
                  </FormControl>
                  <FormDescription>
                    Lowercase letters, numbers, and hyphens only
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Public status page for our main website and services"
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Optional description shown on your status page
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="public"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Public Access</FormLabel>
                    <FormDescription>
                      Allow anyone with the link to view this status page
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="monitors"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Select Monitors</FormLabel>
                    <FormDescription>
                      Choose which monitors to display on this status page
                    </FormDescription>
                  </div>
                  <div className="space-y-2">
                    {monitors.map((monitor: any) => (
                      <FormField
                        key={monitor.id}
                        control={form.control}
                        name="monitors"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={monitor.id}
                              className="flex items-start space-x-3 space-y-0 p-3 border border-border rounded-md"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(monitor.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), monitor.id])
                                      : field.onChange(
                                          field.value?.filter((value) => value !== monitor.id)
                                        );
                                  }}
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel className="font-normal cursor-pointer">
                                  {monitor.name}
                                </FormLabel>
                                <p className="text-sm text-muted-foreground">{monitor.url}</p>
                              </div>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                Create Status Page
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
