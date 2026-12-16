import { useState } from "react";

import {
  cleanDisplayName,
  getInitials,
} from "../utils/formatters";

const companyDomains = {
  google: "google.com",
  microsoft: "microsoft.com",
  amazon: "amazon.com",
  apple: "apple.com",
  meta: "meta.com",
  netflix: "netflix.com",
  nvidia: "nvidia.com",
  adobe: "adobe.com",
  accenture: "accenture.com",
  infosys: "infosys.com",
  tcs: "tcs.com",
  "tata consultancy services": "tcs.com",
  wipro: "wipro.com",
  cognizant: "cognizant.com",
  capgemini: "capgemini.com",
  ibm: "ibm.com",
  oracle: "oracle.com",
  salesforce: "salesforce.com",
  uber: "uber.com",
  flipkart: "flipkart.com",
  swiggy: "swiggy.com",
  zomato: "zomato.com",
  samsung: "samsung.com",
  intel: "intel.com",
  deloitte: "deloitte.com",
  paypal: "paypal.com",
  spotify: "spotify.com",
  atlassian: "atlassian.com",
  "tech mahindra": "techmahindra.com",
};

export default function CompanyLogo({
  company,
  name,
  size = 56,
  className = "",
}) {
  const companyName = cleanDisplayName(
    company?.company_name || name || "Company"
  );

  const domain =
    companyDomains[companyName.toLowerCase()];

  const [failedDomain, setFailedDomain] =
    useState(null);

  const showLogo =
    domain && failedDomain !== domain;

  return (
    <div
      className={`
        relative shrink-0 flex items-center
        justify-center overflow-hidden
        rounded-2xl border border-[#EADCE8]
        bg-gradient-to-br
        from-[#F4DCE5] to-[#E8DFF5]
        text-[#795478]
        ${className}
      `}
      style={{
        width: size,
        height: size,
      }}
      title={companyName}
    >
      {showLogo ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
          alt={`${companyName} logo`}
          loading="lazy"
          className="w-[60%] h-[60%] object-contain"
          onError={() => setFailedDomain(domain)}
        />
      ) : (
        <span
          className="font-serif font-semibold"
          style={{
            fontSize: size * 0.36,
            letterSpacing: "-0.04em",
          }}
        >
          {getInitials(companyName)}
        </span>
      )}
    </div>
  );
}