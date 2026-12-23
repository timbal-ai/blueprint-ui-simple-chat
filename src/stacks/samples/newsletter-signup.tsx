import { NewsletterSignup } from "@/stacks/ui/newsletter-signup";

/** Stands in for the request to your list provider: resolves after a moment, so the sending state shows. */
const subscribe = () => new Promise<void>((resolve) => setTimeout(resolve, 900));

export default function NewsletterSignupSample() {
  return (
    <NewsletterSignup
      title="The Halden Studio letter"
      description="Product notes and one customer story, on the first Tuesday of the month."
      placeholder="you@company.com"
      onSubscribe={subscribe}
      privacy="One email a month. Unsubscribe with one click."
    />
  );
}
