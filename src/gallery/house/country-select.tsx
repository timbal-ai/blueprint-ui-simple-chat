import { useState } from "react";
import { CountrySelect } from "@/house/controls/country-select";

export default function CountrySelectSample() {
  const [value, set] = useState("ES");
  return (
    <div className="mx-auto w-full max-w-sm">
      <CountrySelect label="Billing country" value={value} onChange={code => set(code)}
      regions={[
        { code: "AT", prefix: "+43" }, { code: "BR", prefix: "+55" }, { code: "CA", prefix: "+1" },
        { code: "CL", prefix: "+56" }, { code: "DE", prefix: "+49" }, { code: "ES", prefix: "+34", aliases: ["España"] },
        { code: "FR", prefix: "+33" }, { code: "GB", prefix: "+44" }, { code: "IE", prefix: "+353" },
        { code: "IT", prefix: "+39" }, { code: "MX", prefix: "+52", aliases: ["México"] }, { code: "PT", prefix: "+351" },
        { code: "US", prefix: "+1" },
      ]} />
    </div>
  );
}
