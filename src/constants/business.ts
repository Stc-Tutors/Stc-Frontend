// Who runs STC Tutors, shown in the footer, on the Contact page and in every legal page.
// The company number is left blank until it is confirmed; it is only shown once filled in.
export const BUSINESS = {
  legalName: "STC Edu Consult Limited",
  tradingName: "STC Tutors",
  registrationNumber: "",
  address: "No 12, Bolounduro, Awotan-Apete, Ibadan, Oyo State, Nigeria",
  email: "admin@stctutors.com",
  privacyEmail: "admin@stctutors.com",
  phone: "+234 706 055 4954",
  website: "https://www.stctutors.com",
} as const;

// One line naming the company, e.g. "STC Edu Consult Limited (RC 123456)".
export function businessLegalLine(): string {
  return BUSINESS.registrationNumber
    ? `${BUSINESS.legalName} (RC ${BUSINESS.registrationNumber})`
    : BUSINESS.legalName;
}
