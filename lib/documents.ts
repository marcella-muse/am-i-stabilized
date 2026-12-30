/**
 * Generates the three documents a tenant needs to start:
 *   1. Rent-history request email to DHCR
 *   2. REC-1 ("Request for Records Access") fill-in guide
 *   3. DHCR Form RA-89 (overcharge complaint) fill-in guide. RA-89 is the filing
 *      that gets DHCR to rule on status, overcharge and registration together.
 *      DHCR returns standalone "status determination" requests with instructions
 *      to file RA-89 instead, so the tool doesn't offer one.
 *
 * Plain text so tenants can paste into email or print. Everything is generated
 * in the browser from what the tenant typed — nothing is stored.
 */

export interface TenantInfo {
  fullName: string;
  address: string; // street address of the apartment
  apt: string;
  borough: string;
  zip: string;
  email: string;
  phone: string;
  ownerName: string; // landlord of record, prefilled from PLUTO, editable
  moveInDate: string;
  currentRent: string;
}

// VERIFY these against https://hcr.ny.gov/records-access before launch.
export const DHCR = {
  recordsEmail: "rentinfo@hcr.ny.gov",
  mailingAddress: [
    "NYS Homes and Community Renewal",
    "Office of Rent Administration — Records Access Officer",
    "Gertz Plaza, 92-31 Union Hall Street",
    "Jamaica, NY 11433",
  ],
  rec1Url: "https://hcr.ny.gov/records-access",
  formsUrl: "https://hcr.ny.gov/tenant-owner-forms",
  rentConnectUrl: "https://hcr.ny.gov/tenants-online-services",
};

export const RA89_TITLE =
  "Tenant's Complaint of Rent and/or Other Specific Overcharges in a Rent Stabilized Apartment";

/** What the tenant already learned from their DHCR rent history, if anything. */
export interface HistoryFacts {
  lastRegisteredRent: number | null;
  lastRegisteredYear: number | null;
}

const today = () =>
  new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

const or = (v: string, placeholder: string) => (v && v.trim() ? v.trim() : `[${placeholder}]`);

export function rentHistoryEmail(t: TenantInfo) {
  const subject = `Rent history request — ${or(t.address, "address")}, Apt ${or(t.apt, "apt")}, ${or(t.borough, "borough")}`;
  const body = `To the Records Access Officer,

I am the tenant of record at ${or(t.address, "address")}, Apartment ${or(t.apt, "apt")}, ${or(t.borough, "borough")}, NY ${or(t.zip, "ZIP")}. I am requesting a copy of the complete rent registration history for my apartment, from the earliest available year to the present.

Please send the records to the address above or to this email address.

Attached is proof of my tenancy (a copy of my current lease and a recent rent receipt or bill) and a copy of my photo ID.

Thank you,
${or(t.fullName, "your full name")}
${or(t.phone, "phone")}
${or(t.email, "email")}
`;
  return { to: DHCR.recordsEmail, subject, body };
}

export function rec1Guide(t: TenantInfo) {
  return `REC-1 "REQUEST FOR RECORDS ACCESS" — FILL-IN GUIDE
Download the form at ${DHCR.rec1Url}. Copy these answers onto it.

SECTION 1 — Requester
  Name:          ${or(t.fullName, "your full name")}
  Address:       ${or(t.address, "address")}, Apt ${or(t.apt, "apt")}, ${or(t.borough, "borough")}, NY ${or(t.zip, "ZIP")}
  Phone / email: ${or(t.phone, "phone")} / ${or(t.email, "email")}

SECTION 2 — Building / apartment the records are about
  Address:       ${or(t.address, "address")}
  Apartment:     ${or(t.apt, "apt")}
  Owner:         ${or(t.ownerName, "landlord name from your lease")}

SECTION 3 — Your relationship to the records
  Current tenant of the apartment.

SECTIONS 4–8 — Choose ONE category only
  Choose the category for an individual apartment's rent history and ask for
  the complete registration history for Apt ${or(t.apt, "apt")}, all available years.
  (Asking for any deregulation/exemption filings on the unit is also worth writing in.)

SIGN AND DATE the form.

ATTACH: copy of your lease + proof you live there (rent receipt, utility bill) + photo ID.
  Missing proof is the most common reason requests are rejected.

SEND by email to ${DHCR.recordsEmail} or by mail to:
  ${DHCR.mailingAddress.join("\n  ")}

Keep a copy of everything you send and note the date.
`;
}

export function ra89Guide(t: TenantInfo, h: HistoryFacts = { lastRegisteredRent: null, lastRegisteredYear: null }) {
  const lastRent = h.lastRegisteredRent != null ? `$${h.lastRegisteredRent.toLocaleString("en-US")}` : "$___";
  const lastYear = h.lastRegisteredYear != null ? String(h.lastRegisteredYear) : "____";
  return `DHCR FORM RA-89 — FILL-IN GUIDE
"${RA89_TITLE}"

WHY THIS FORM
RA-89 is the filing that gets DHCR to rule. It asks DHCR to decide your apartment's rent-stabilization status, whether you've been overcharged, and whether the apartment was properly registered, all in one case. A standalone "status determination" request is usually returned with instructions to file this form instead.

BEFORE YOU FILE
Get your apartment's rent history from DHCR (documents 1 or 2 above). The complaint is much stronger with it attached.

HOW TO FILE (no fee)
• Online: NYS Rent Connect, from ${DHCR.rentConnectUrl}
• By mail: download the RA-89 form from ${DHCR.formsUrl} and mail it to NYS Homes and Community Renewal, Office of Rent Administration, ${DHCR.mailingAddress.slice(2).join(", ")}

ANSWERS TO COPY ONTO THE FORM
• Tenant: ${or(t.fullName, "your full name")}
• Apartment: ${or(t.address, "address")}, Apt ${or(t.apt, "apt")}, ${or(t.borough, "borough")}, NY ${or(t.zip, "ZIP")}
• Phone / email: ${or(t.phone, "phone")} / ${or(t.email, "email")}
• Owner: ${or(t.ownerName, "landlord name from your lease or rent bill")}
• Moved in: ${or(t.moveInDate, "move-in date")}
• Current rent: $${or(t.currentRent, "current rent")} per month
• Initial rent: [the rent on your first lease]
• Overcharge item: check the box for the rent being higher than the legal regulated rent.

SUGGESTED EXPLANATION
For the form's explanation section or an attached sheet. Edit it to match your facts.

I believe my apartment is subject to rent stabilization and that I am being charged more than the legal regulated rent. The building appears to have been built before 1974 and to contain six or more residential units. [Edit if your basis is different, e.g. a J-51 or 421-a tax benefit.] DHCR's registration records show a last registered stabilized rent of ${lastRent} in ${lastYear}, followed by [describe, e.g. "REG NOT FOUND" for later years, with no registered reason for exemption]. I am not aware of any order or filing establishing that the apartment lawfully left rent stabilization. I ask DHCR to determine the apartment's regulatory status and legal regulated rent, find whether I have been overcharged and order any refund due, and address the owner's failure to register the apartment.

ATTACH COPIES (never originals)
All your leases, rent receipts or bank records showing what you paid, your DHCR rent history, and any DHCR orders.

Keep paying your rent on time while the complaint is pending. Keep a full copy of what you file, plus the online confirmation or mail tracking.

---
Not legal advice. A tenant lawyer or tenant organization can review your complaint before you file, often for free.
`;
}
