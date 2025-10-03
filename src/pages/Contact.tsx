import { useState } from "react";
import { z } from 'zod';
import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { DynamicForm, FormFieldConfig } from "@/components/ui/DynamicForm";
import { Button } from "@/components/ui/button";
import { Mail, MessageSquare, Phone, Clock } from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(1, "Subject is required"),
  priority: z.string().min(1, "Priority is required"),
  message: z.string().min(1, "Message is required"),
});

type ContactFormData = z.infer<typeof contactSchema>;

const Contact = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const onSubmit = async (data: ContactFormData) => {
    try {
      setIsSubmitted(true);
    } catch (error) {
      console.error('Failed to submit contact form:', error);
    }
  };

  if (isSubmitted) {
    return (
      <StandardPage title="Message Sent!">
        <div className="max-w-2xl mx-auto text-center">
          <StandardCard title="Message Sent!">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-api-success/10 rounded-full flex items-center justify-center mx-auto">
                <Mail className="h-8 w-8 text-api-success" />
              </div>
              <p className="text-muted-foreground">
                Thank you for contacting us. We'll get back to you within 24 hours.
              </p>
              <Button onClick={() => setIsSubmitted(false)} variant="outline">
                Send Another Message
              </Button>
            </div>
          </StandardCard>
        </div>
      </StandardPage>
    );
  }

  const contactMethods = [
    {
      icon: Mail,
      title: "Email Support",
      description: "Get help via email",
      details: "support@apiflow.com",
      responseTime: "Within 24 hours"
    },
    {
      icon: MessageSquare,
      title: "Live Chat",
      description: "Chat with our team",
      details: "Available in dashboard",
      responseTime: "Within 2 hours"
    },
    {
      icon: Phone,
      title: "Phone Support",
      description: "Enterprise customers only",
      details: "+1 (555) 123-4567",
      responseTime: "Business hours"
    }
  ];

  const fields: FormFieldConfig<ContactFormData>[] = [
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'subject', label: 'Subject', type: 'text', required: true },
    { name: 'priority', label: 'Priority', type: 'select', options: [{value: 'low', label: 'Low'}, {value: 'medium', label: 'Medium'}, {value: 'high', label: 'High'}, {value: 'urgent', label: 'Urgent'}] },
    { name: 'message', label: 'Message', type: 'textarea', placeholder: 'Describe your issue or question...', required: true },
  ];

  return (
    <StandardPage
      title="Contact Support"
      description="Get in touch with our support team. We're here to help!"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {contactMethods.map((method) => {
          const Icon = method.icon;
          return (
            <StandardCard key={method.title} title={method.title} description={method.description} icon={Icon}>
              <div className="text-center space-y-2">
                <p className="font-medium">{method.details}</p>
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {method.responseTime}
                </div>
              </div>
            </StandardCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <StandardCard title="Send us a message" description="Fill out the form below and we'll get back to you as soon as possible">
          <DynamicForm
            schema={contactSchema}
            fields={fields}
            onSubmit={onSubmit}
            submitText="Send Message"
          />
        </StandardCard>

        <div className="space-y-6">
          <StandardCard title="Before you contact us">
            <div>
              <h4 className="font-medium mb-2">Check our resources:</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• <a href="/help" className="text-api-secondary hover:underline">Help Center & FAQ</a></li>
                <li>• <a href="/docs" className="text-api-secondary hover:underline">API Documentation</a></li>
                <li>• <a href="/status" className="text-api-secondary hover:underline">Service Status</a></li>
                <li>• <a href="/getting-started" className="text-api-secondary hover:underline">Getting Started Guide</a></li>
              </ul>
            </div>
          </StandardCard>

          <StandardCard title="Support Hours">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email Support:</span>
                <span>24/7</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Live Chat:</span>
                <span>9 AM - 6 PM PST</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone Support:</span>
                <span>Enterprise only</span>
              </div>
            </div>
          </StandardCard>
        </div>
      </div>
    </StandardPage>
  );
};

export default Contact;