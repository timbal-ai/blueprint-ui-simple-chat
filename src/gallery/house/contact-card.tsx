import { useState } from "react";
import { Building } from "@/house/icons";
import { ContactCard } from "@/house/record/contact-card";
import { LOCALE } from "@/house/format";

export default function ContactSample() {
  const [tags, setTags] = useState(["Wholesale", "Buyer"]);
  return <ContactCard name="Mara Soto" role="Purchasing lead" company="Vale Works" logo={<Building className="size-3.5" />}
    email="mara@vale.example" phone="+1 503 555 0147" location="Portland, OR" status="online"
    localTime={new Intl.DateTimeFormat(LOCALE, { timeZone: "America/Los_Angeles", timeStyle: "short" }).format(new Date())}
    tags={tags} onTagsChange={setTags} onEmail={() => window.location.assign("mailto:mara@vale.example")}
    onCall={() => window.location.assign("tel:+15035550147")} />;
}
