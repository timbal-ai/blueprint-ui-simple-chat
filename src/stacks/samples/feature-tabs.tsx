import { ChangelogEntry } from "@/stacks/ui/changelog-entry";
import { FeatureTabs, type FeatureTab } from "@/stacks/ui/feature-tabs";
import { MetricStrip } from "@/stacks/ui/metric-strip";
import { NewsletterSignup } from "@/stacks/ui/newsletter-signup";
import { Gauge, Mail, Megaphone } from "@/house/icons";

/* `preview` is any node: a screenshot, a video or, as here, a small live piece of the product. */
const ITEMS: FeatureTab[] = [
  {
    id: "notes",
    title: "Release notes",
    description: "Write what shipped once and publish it to your site and your app.",
    icon: <Megaphone />,
    preview: (
      <ChangelogEntry
        version="v2.8"
        date="Mar 14"
        title="Scheduled reports"
        changes={[
          { kind: "new", text: "Schedule any saved report daily or weekly." },
          { kind: "improved", text: "Exports of 50,000 rows finish three times faster." },
          { kind: "fixed", text: "Filters no longer reset when you switch workspaces." },
        ]}
      />
    ),
  },
  {
    id: "email",
    title: "Email updates",
    description: "Readers subscribe in one step and get each release in their inbox.",
    icon: <Mail />,
    preview: <NewsletterSignup description="Every release, once a month." onSubscribe={() => {}} />,
  },
  {
    id: "reach",
    title: "Reach",
    description: "See how many people read a release and how many came back for it.",
    icon: <Gauge />,
    preview: (
      <MetricStrip
        metrics={[
          { value: 12480, label: "Readers this month" },
          { value: 38.5, suffix: "%", decimals: 1, label: "Came back within a week" },
        ]}
      />
    ),
  },
];

export default function FeatureTabsSample() {
  return <FeatureTabs items={ITEMS} aria-label="What Beacon does" />;
}
