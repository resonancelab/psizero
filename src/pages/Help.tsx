import { useState } from "react";
import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search, Book, MessageCircle, Mail } from "lucide-react";

const Help = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const faqs = [
    {
      question: "How do I get started with the API?",
      answer: "Getting started is easy! First, sign up for an account and generate your API key. Then check out our Getting Started guide for step-by-step instructions on making your first API call."
    },
    {
      question: "What are the rate limits for each plan?",
      answer: "Rate limits vary by plan: Free plan allows 1,000 requests per month, Pro plan allows 100,000 requests per month, and Enterprise plans have custom limits based on your needs."
    },
    {
      question: "How do I upgrade my plan?",
      answer: "You can upgrade your plan anytime from your account dashboard. Go to the Plans page, select your desired plan, and follow the checkout process. Changes take effect immediately."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards (Visa, MasterCard, American Express) and PayPal for subscription payments. Enterprise customers can also arrange for invoice billing."
    },
    {
      question: "How can I monitor my API usage?",
      answer: "Your dashboard provides real-time usage monitoring including request counts, response times, and error rates. You can also set up alerts to notify you when approaching limits."
    },
    {
      question: "Do you offer technical support?",
      answer: "Yes! Free plans include email support, Pro plans get priority support, and Enterprise customers receive 24/7 dedicated support with guaranteed response times."
    }
  ];

  const categories = [
    {
      title: "API Documentation",
      description: "Complete reference for all API endpoints",
      icon: Book,
      link: "/docs"
    },
    {
      title: "Getting Started",
      description: "Step-by-step setup and integration guide",
      icon: MessageCircle,
      link: "/getting-started"
    },
    {
      title: "Contact Support",
      description: "Get help from our support team",
      icon: Mail,
      link: "/contact"
    }
  ];

  const filteredFaqs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <StandardPage
      title="Help Center"
      description="Find answers to common questions and get the help you need"
    >
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search for help..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <StandardCard
              key={category.title}
              title={category.title}
              description={category.description}
              icon={Icon}
              clickable
              onClick={() => window.location.href = category.link}
            >
              <Button variant="outline" className="w-full">
                Learn More
              </Button>
            </StandardCard>
          );
        })}
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-6">Frequently Asked Questions</h2>
        {filteredFaqs.length > 0 ? (
          <StandardCard title="Frequently Asked Questions">
            <Accordion type="single" collapsible>
              {filteredFaqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </StandardCard>
        ) : (
          <StandardCard title="No Results Found">
            <p className="text-muted-foreground">
              No results found for "{searchQuery}". Try different keywords or{" "}
              <Button variant="link" className="p-0 h-auto" onClick={() => setSearchQuery("")}>
                clear your search
              </Button>
              .
            </p>
          </StandardCard>
        )}
      </div>

      <div className="mt-12 text-center">
        <StandardCard title="Still need help?">
          <p className="text-muted-foreground mb-4">
            Can't find what you're looking for? Our support team is ready to help.
          </p>
          <Button>
            Contact Support
          </Button>
        </StandardCard>
      </div>
    </StandardPage>
  );
};

export default Help;