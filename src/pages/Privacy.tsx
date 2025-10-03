import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";

const Privacy = () => {
  return (
    <StandardPage
      title="Privacy Policy"
      description="Last updated: December 13, 2024"
    >
      <div className="space-y-8">
        <StandardCard title="1. Information We Collect">
          <p>We collect information you provide directly to us, such as:</p>
          <ul className="list-disc pl-6 mt-4">
            <li>Account registration information (name, email, company)</li>
            <li>Billing and payment information</li>
            <li>API usage data and analytics</li>
            <li>Support communications</li>
          </ul>
        </StandardCard>

        <StandardCard title="2. How We Use Your Information">
          <p>We use the information we collect to:</p>
          <ul className="list-disc pl-6 mt-4">
            <li>Provide, maintain, and improve our services</li>
            <li>Process transactions and send billing notifications</li>
            <li>Respond to your comments and questions</li>
            <li>Monitor and analyze usage trends</li>
            <li>Detect and prevent fraud or abuse</li>
          </ul>
        </StandardCard>

        <StandardCard title="3. Data Sharing and Disclosure">
          <p>
            We do not sell, trade, or otherwise transfer your personal information to third parties except as described in this policy. 
            We may share your information with trusted service providers who assist us in operating our platform.
          </p>
        </StandardCard>

        <StandardCard title="4. Data Security">
          <p>
            We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, 
            alteration, disclosure, or destruction. All data transmissions are encrypted using industry-standard protocols.
          </p>
        </StandardCard>

        <StandardCard title="5. Data Retention">
          <p>
            We retain your personal information for as long as necessary to provide our services and fulfill the purposes outlined in this policy, 
            unless a longer retention period is required by law.
          </p>
        </StandardCard>

        <StandardCard title="6. Your Rights">
          <p>You have the right to:</p>
          <ul className="list-disc pl-6 mt-4">
            <li>Access and update your personal information</li>
            <li>Request deletion of your data</li>
            <li>Opt-out of marketing communications</li>
            <li>Export your data in a portable format</li>
          </ul>
        </StandardCard>

        <StandardCard title="7. Contact Us">
          <p>
            If you have any questions about this Privacy Policy, please contact us at privacy@apiflow.com or through our support channel.
          </p>
        </StandardCard>
      </div>
    </StandardPage>
  );
};

export default Privacy;