import { BUSINESS, businessLegalLine } from "@/constants/business";

// The wording of the Terms & Conditions, Privacy Policy, Cookie Policy and Refund Policy. One source, so the
// sign-in "Terms" gate and the public /terms, /privacy, /cookies and /refunds pages can never disagree. If a Super
// Admin saves their own Terms in Site Content (key "terms-and-conditions"), that text takes precedence over
// TERMS_SECTIONS everywhere it is shown.
//
// When the Terms change in a way users must agree to again, also change BUILT_IN_TERMS_VERSION in
// stcbe/src/services/terms.service.ts so everyone is asked once more.

export const TERMS_CONTENT_KEY = "terms-and-conditions";
export const LEGAL_LAST_UPDATED = "17 December 2026";
// The Cookie Policy changed on its own date (the referral code it now lists); the other legal pages keep LEGAL_LAST_UPDATED.
export const COOKIE_LAST_UPDATED = "21 December 2026";
// The Privacy Policy changed on its own date (optional learning needs now listed).
export const PRIVACY_LAST_UPDATED = "22 December 2026";

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  items?: string[];
  closing?: string[];
}

const EMAIL = BUSINESS.email;
const PRIVACY_EMAIL = BUSINESS.privacyEmail;
const PHONE = BUSINESS.phone;
const COMPANY = businessLegalLine();
const ADDRESS = BUSINESS.address;

// Shown on every legal page under the title, so nobody has to hunt for who they are dealing with.
export const BUSINESS_SUMMARY = `${BUSINESS.tradingName} is run by ${COMPANY}, ${ADDRESS}. Email ${EMAIL}, phone ${PHONE}.`;

export const LEGAL_DOCUMENTS = [
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/refunds", label: "Refund Policy" },
] as const;

// ─── Terms & Conditions ──────────────────────────────────────────────────────────────────────────────

export const TERMS_INTRO =
  "These Terms explain the rules for using STC Tutors, what you can expect from us, and what we expect from you. Please read them carefully. Our Privacy Policy, Cookie Policy and Refund Policy form part of these Terms.";

export const TERMS_SECTIONS: LegalSection[] = [
  {
    id: "about",
    heading: "1. About these Terms",
    paragraphs: [
      `These Terms & Conditions (the "Terms") govern your use of the STC Tutors website and learning platform (the "Platform"). The Platform is run by ${COMPANY} ("STC", "we" or "us"), ${ADDRESS}. When you buy lessons or courses from us, your contract is with ${BUSINESS.legalName}.`,
      "By creating an account, enrolling a child or student, applying to teach, or otherwise using the Platform, you agree to these Terms. If you do not agree, please do not use the Platform.",
      "If you register a child, you accept these Terms on the child's behalf and are responsible for their use of the Platform.",
    ],
  },
  {
    id: "accounts",
    heading: "2. Who can have an account",
    items: [
      "Adults (18 and over) can open a parent, tutor or adult-learner account.",
      "Children under 16 can use the Platform only through a login that a parent or guardian creates and supervises.",
      "Learners aged 16 or 17 can sign up themselves, but a parent or guardian must confirm the account from their own email within 7 days. Until then, and if the parent does not confirm, the account stays limited or is closed.",
      "Organisations that run their own branded space on the Platform accept these Terms for their staff, and must have their own right to share learners' information with us.",
      "The information you give us must be true, complete and kept up to date. We may ask you to verify it.",
      "Keep your password private. You are responsible for what is done through your account, and must tell us straight away if you think someone else has used it. One person, one account: do not share a login or create duplicate accounts.",
    ],
  },
  {
    id: "service",
    heading: "3. What STC provides",
    paragraphs: [
      "STC Tutors is an online platform that connects learners and their parents with tutors for live online lessons, and provides the tools to enrol, schedule, attend, pay for and review those lessons. Our services include academic tutoring, exam preparation, technology training, digital and soft skills, career coaching, language and culture, music, adult education and recorded video courses.",
      "Lessons take place in our own online classroom or through a video-meeting link. We check tutors before they teach (see section 5). We approve class schedules and tutor allocations, so a requested schedule or tutor is not confirmed until we, or the relevant Head of Department, have approved it and you have been told.",
      "We work hard to make lessons effective, but results depend on many things, including the learner's own effort and attendance. We do not promise particular results, grades, exam passes, admissions, certificates from other bodies, jobs or internships.",
    ],
  },
  {
    id: "parents-students",
    heading: "4. Parents, guardians and learners",
    items: [
      "A parent or guardian is responsible for supervising a child during lessons and for the child's behaviour on the Platform.",
      "Parents should make sure a child has a suitable device, a reliable connection and a quiet place to learn, and should be reachable during the child's lessons where appropriate.",
      "Children's logins are for the child's own learning. Payments, wallet top-ups, referral earnings and subscription changes are handled by the parent from their own account.",
      "Please be honest about the learner's level, needs and availability so that we can match the right tutor.",
    ],
  },
  {
    id: "tutors",
    heading: "5. Tutors",
    paragraphs: [
      "Tutors apply through our application and checking process, which can include identity and qualification checks, references, an interview and a questionnaire. We may approve, reject or withdraw approval, and approval is not a promise of any number of lessons or learners.",
      "Unless we agree otherwise in writing, tutors work with us as independent contractors, not employees.",
      "As a tutor you agree to:",
    ],
    items: [
      "keep your profile, qualifications, availability and payout details accurate (some profile changes need our approval before they go live);",
      "start and end lessons on time, prepare properly, and follow the class schedule agreed on the Platform;",
      "treat learners and parents with respect and put learner safety and wellbeing first;",
      "keep all communication with learners and parents on the Platform, and not arrange lessons or take payment outside it for learners you met through STC;",
      "protect learners' personal information and use it only to deliver their lessons; and",
      "give as much notice as possible if you must change or cancel a lesson.",
    ],
  },
  {
    id: "scheduling",
    heading: "6. Booking, rescheduling and cancellation",
    paragraphs: [
      "Lessons are booked against a weekly schedule that we approve. Changes are made through the Platform, and the notice period that applies is shown there when you make the change. At the moment it is 12 hours for parents and learners and 24 hours for tutors.",
      "Parents and learners can cancel one of their own private lessons straight away if they give at least the notice period. A shorter-notice cancellation, a cancellation of a shared group class, and any request to move a lesson to a new time are sent to us to approve.",
      "If a learner misses a lesson without notice, or cancels or moves it after the notice period, part of that lesson's fee may be kept to pay the tutor for the time they set aside; the rest is credited to your wallet. You can appeal any such charge from your account and we will review it.",
      "A tutor who reschedules at short notice may have a charge deducted from their earnings. A change proposed by a tutor must be confirmed by the parent or learner and approved by us before it takes effect.",
      "If a lesson does not take place because of a fault on our side or the tutor's, we will arrange a replacement lesson or refund it, as set out in our Refund Policy.",
    ],
  },
  {
    id: "payments",
    heading: "7. Fees, payments and your wallet",
    items: [
      "Prices are shown on the Platform in the currency stated before you pay. You pay the price shown at checkout, including any coupon or discount that applies to you.",
      "Card and bank payments are handled by our payment providers, Paystack and Flutterwave. We never see or store your full card details.",
      "Money in your wallet can be used to pay for lessons and services on the Platform. A top-up is credited once the payment provider confirms it.",
      "Your right to cancel, and how refunds and wallet credit work, are set out in our Refund Policy.",
      "We may pause access to lessons while a payment is overdue.",
    ],
  },
  {
    id: "recordings",
    heading: "8. Live classes and recordings",
    paragraphs: [
      "Only the tutor can start a recording, and only where recording is allowed for that class. Everyone in the class sees when a recording is running. A recording is kept for a limited time (currently 60 days) and is available only to the people in that class and authorised STC staff. See our Privacy Policy for details.",
      "Some courses use online tests run by our exam provider, which can ask for camera, microphone or screen access while the test is running. You will be told before a test starts.",
    ],
  },
  {
    id: "referrals",
    heading: "9. Referral programme",
    paragraphs: [
      "You can share your personal referral link. When someone you referred makes their first payment, you may earn a commission at the rate shown on your Refer & Earn page. Commission is held until it has cleared our checks and can then be withdrawn after we approve it.",
      "We can change the commission rate for future referrals. We may withhold or reverse commission that comes from self-referral, false or duplicate accounts, refunded payments, or any other misuse of the programme.",
    ],
  },
  {
    id: "payouts",
    heading: "10. Tutor earnings and payouts",
    paragraphs: [
      "Tutors are paid the agreed rate or share for lessons they complete, less any deductions described on the Platform (for example short-notice charges). Earnings are worked out from lessons recorded as completed on the Platform.",
      "We review and approve each withdrawal request before paying it to the payout details you have given us, so please keep them correct. We are not responsible for a payment sent to details you entered wrongly.",
      "Tutors are responsible for any tax on what they earn.",
    ],
  },
  {
    id: "conduct",
    heading: "11. Behaviour and safety",
    paragraphs: ["Everyone using the Platform must:"],
    items: [
      "be respectful: no harassment, bullying, discrimination, threats or abusive language;",
      "never share, ask for or show sexual, violent or otherwise inappropriate content, or anything unlawful;",
      "not record, screenshot or share a lesson or another person's images or information without the agreement of everyone involved;",
      "not try to get into accounts, data or parts of the Platform that are not theirs, interfere with how it works, or copy it by automated means; and",
      "not use the Platform to advertise other services or to collect other users' personal details.",
    ],
    closing: [
      "If something worries you (a safeguarding concern, a complaint, or behaviour that breaks these rules), use the Complaints or Support section of your account or contact us directly. We take child-safety reports seriously and may act immediately, including suspending accounts and telling the relevant authorities.",
    ],
  },
  {
    id: "content",
    heading: "12. Content and intellectual property",
    paragraphs: [
      "The Platform, its design, software and the learning materials we provide belong to STC or the people who licensed them to us. You may use them only for your own learning or teaching on the Platform, and may not copy, sell or share them.",
      "You keep ownership of what you upload (such as a profile photo, documents or assignment work). You allow us to store, show and process it as needed to run the Platform and provide our services to you.",
      "Materials a tutor creates and uploads to the Platform for STC learners may be used by STC for the learners it serves, unless we agree otherwise in writing.",
    ],
  },
  {
    id: "communications",
    heading: "13. Messages and communications",
    paragraphs: [
      "We will send you service messages by email and by in-app or browser notification, for example lesson reminders, payment receipts, schedule approvals and security alerts. These are part of the service.",
      "Messages sent through the Platform may be read by authorised STC staff to keep learners safe, to handle complaints and to check quality. Each person sees only the contact details they need.",
    ],
  },
  {
    id: "suspension",
    heading: "14. Suspension and ending your account",
    paragraphs: [
      "You can stop using the Platform at any time and can ask us to delete your account (see our Privacy Policy for what that involves).",
      "We may suspend or close an account if we reasonably believe these Terms have been broken, that someone's safety is at risk, that information given to us is false, or that the law requires it. Where we can, we will tell you why. Money that is properly due to you will still be paid or credited in line with these Terms and our Refund Policy.",
    ],
  },
  {
    id: "liability",
    heading: "15. Our responsibility to you",
    paragraphs: [
      "We will provide our services with reasonable care and skill. Lessons can sometimes be affected by things outside our control, such as internet or power cuts; where that happens we will offer a replacement lesson.",
      "As far as the law allows, we are not responsible for losses that were not foreseeable, or for business losses. Otherwise, our total responsibility to you for any claim is limited to the fees you paid us for the lessons or course the claim relates to.",
      "Nothing in these Terms takes away your legal rights as a consumer, or limits our responsibility where the law does not allow it to be limited, including for fraud, or for death or personal injury caused by our negligence.",
    ],
  },
  {
    id: "changes",
    heading: "16. Changes to these Terms",
    paragraphs: [
      "We may update these Terms from time to time. When we make an important change we will ask you to read and accept the new version the next time you sign in. A change does not affect lessons you have already paid for, unless the law requires it or the change is in your favour.",
    ],
  },
  {
    id: "law",
    heading: "17. Complaints, governing law and disputes",
    paragraphs: [
      "If you have a complaint, please contact us first so we can try to put it right. We aim to reply within 5 working days.",
      "These Terms are governed by the laws of the Federal Republic of Nigeria, and the courts of Nigeria can hear disputes. If you live in another country, you keep the protection of the consumer laws of that country and can bring a claim in its courts.",
    ],
  },
  {
    id: "contact",
    heading: "18. Contact us",
    paragraphs: [`${COMPANY}, ${ADDRESS}. Email ${EMAIL}, call ${PHONE}, or use the form on our Contact page.`],
  },
];

// ─── Privacy Policy ──────────────────────────────────────────────────────────────────────────────────

export const PRIVACY_INTRO =
  "This policy explains what personal information STC Tutors collects, why, who we share it with, how long we keep it, and the rights you have. We take particular care with children's information.";

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "who-we-are",
    heading: "1. Who we are",
    paragraphs: [
      `STC Tutors is run by ${COMPANY} ("STC", "we" or "us"), ${ADDRESS}. We are the data controller for the personal information described in this policy. You can reach us about privacy at ${PRIVACY_EMAIL}.`,
      'This policy covers the STC Tutors website and learning platform (the "Platform"). It is written to meet the Nigeria Data Protection Act 2023 and, where they apply to you, the data-protection laws of the country where you live.',
      "Where an organisation runs its own branded space on the Platform, that organisation decides how it uses its learners' information and we act on its instructions. Its own privacy notice also applies.",
    ],
  },
  {
    id: "what-we-collect",
    heading: "2. Information we collect",
    paragraphs: ["We only ask for what we need. What we hold depends on how you use the Platform."],
    items: [
      "Account details: name, email address, phone number, country, and a password (stored only in scrambled form).",
      "Parents and learners: for each child or learner, their name, date of birth, gender, country, nationality, main language, class or level, school, subjects, learning goals and schedule, and an optional profile photo. Parents give us their own contact details and, optionally, their occupation. If you choose to, you can also tell us about any learning needs (such as extra time or a slower pace) so the tutor can adapt; this is optional, seen only by STC staff and the tutor matched with the learner, and you can ask us to change or remove it at any time. We do not ask for identity numbers or medical details for children.",
      "Tutors: profile and biography, qualifications, education and teaching history, certificates, availability, teaching setup, references, answers to our questionnaire, identity documents such as a government ID, a CV, an introduction video, and the bank or payout details we need to pay you.",
      "Lessons and learning: schedules, attendance and session times, assignments, marks, tests, feedback and reports, and lesson links.",
      "Live classes: when you join our online classroom, your name, camera and microphone are shared with the others in the class while it runs. If the tutor records a class (only where allowed, and with a visible notice), we keep the recording and may produce a written transcript and captions from it.",
      "Online tests: some tests are run by our exam provider, which may use your camera, microphone and screen during the test to check it is fair.",
      "Payments: what was paid, when and for what, wallet balances and transactions, subscriptions, referral earnings and payout requests. Card details go straight to our payment providers; we never see or store full card numbers.",
      "Messages and forms: messages sent through the Platform, complaints, and what you send us through the contact, demo, careers and organisation forms.",
      "Technical information: your IP address, device and browser type, and error logs, used to keep the Platform secure and working. We work out your country from your IP address on our own servers, to show prices in the right currency.",
      "Campaign pages only: if you agree to marketing cookies on one of our campaign pages, Meta (Facebook and Instagram) receives information about your visit (see our Cookie Policy).",
    ],
  },
  {
    id: "how-we-use",
    heading: "3. How we use your information",
    items: [
      "to create and run your account and provide our services: matching learners with suitable tutors, scheduling, delivering and recording lessons, and reporting progress;",
      "to check tutors and keep children and other users safe;",
      "to take payments and wallet top-ups, run subscriptions, pay referral commission and pay tutors;",
      "to send service messages such as lesson reminders, receipts, approvals and security alerts;",
      "to handle support requests and complaints and check the quality of lessons;",
      "to find and fix problems and improve the Platform, using combined figures wherever possible;",
      "on campaign pages only, and only with your agreement, to measure how well our adverts work; and",
      "to meet our legal, tax and accounting duties and to prevent fraud and misuse.",
    ],
    closing: ["We do not sell your personal information. We do not use children's information for advertising."],
  },
  {
    id: "lawful-basis",
    heading: "4. Our legal reasons for using it",
    items: [
      "Contract: it is needed to provide the services you or your child signed up for.",
      "Consent: for example, for marketing cookies on campaign pages and for class recordings. You can withdraw consent at any time; this does not affect what was done before.",
      "Legitimate interests: keeping the Platform and its users safe and secure, preventing fraud and improving our services, weighed against your rights.",
      "Legal duty: for example, keeping financial records or responding to lawful requests from authorities.",
    ],
  },
  {
    id: "children",
    heading: "5. Children's information",
    paragraphs: [
      "Children under 16 use the Platform only through a parent or guardian, who gives consent for their information. Learners aged 16 or 17 who sign up themselves need a parent or guardian to confirm the account within 7 days. We collect only what is needed to teach the child well and keep them safe.",
      "Tutors and staff see only the information about a child they need for the lessons or tasks they are responsible for, and lesson communication takes place through the Platform. A parent can ask to see, correct or delete their child's information at any time (see \"Your rights\").",
    ],
  },
  {
    id: "sharing",
    heading: "6. Who we share information with",
    paragraphs: ["We share personal information only where needed, and only with:"],
    items: [
      "the tutors, parents and learners involved in a lesson, limited to what each needs to see;",
      "STC staff, including Heads of Department, who see specific tutors, learners or reports only as their role needs;",
      "an organisation that runs its own space on the Platform, for the learners and staff in that space;",
      "the companies that help us run the Platform, under agreements that limit what they can do with it: Paystack and Flutterwave (payments), Cloudinary (photos and documents you upload), our video providers (lesson videos and video courses), LiveKit (our online classroom), our recording storage provider, OpenAI (turning class recordings into transcripts and captions, where this is switched on), Resend (email), Google Firebase (browser notifications), MongoDB Atlas (database), Netlify and Render (website and server hosting), Better Stack (error logs), our online exam provider, and Google, YouTube or other meeting services where a lesson link or video uses them;",
      "Meta, only for visitors to our campaign pages who accept marketing cookies; and",
      "courts, regulators, the police or other authorities where the law requires it, or where it is needed to protect a child or another person from harm.",
    ],
    closing: ["If we ever reorganise or sell the business, your information may pass to the new owner, who must respect this policy."],
  },
  {
    id: "transfers",
    heading: "7. Where your information is stored",
    paragraphs: [
      "Several of the companies listed above store or process information outside the country where you live, including in the United States and Europe. When that happens we rely on the protections the law allows, such as contract terms that require them to protect your information to the standard of this policy.",
    ],
  },
  {
    id: "retention",
    heading: "8. How long we keep it",
    items: [
      "Account, learning and lesson records: while your account is open, and afterwards only for as long as we need them to deal with questions, complaints or legal claims, unless you ask us to delete them sooner.",
      "Payment, payout and wallet records: for as long as tax and accounting law requires.",
      "Class recordings: deleted automatically after 60 days.",
      "Unfinished sign-ups: deleted automatically after 30 days.",
      "Contact, demo, careers and organisation enquiries, and tutor applications we do not accept: for as long as we need them to deal with the enquiry or application and any follow-up. You can ask us to delete them at any time.",
    ],
    closing: [
      "When an account is deleted at your request we remove or scramble its personal details and keep only the records the law requires us to keep.",
    ],
  },
  {
    id: "security",
    heading: "9. How we protect it",
    paragraphs: [
      "We protect personal information with scrambled passwords, encrypted connections, private storage for identity documents, access limited by role, checks on every uploaded file, and monitoring for misuse. No system is perfectly secure, so please use a strong, unique password. If a breach puts your information at risk, we will tell you and the regulator as the law requires.",
    ],
  },
  {
    id: "rights",
    heading: "10. Your rights",
    paragraphs: ["You can ask us to:"],
    items: [
      "give you a copy of the personal information we hold about you;",
      "correct information that is wrong or incomplete (you can edit most details yourself in your profile);",
      "delete your account and personal information, apart from records the law requires us to keep;",
      "stop or limit some uses of your information, or move it to another service; and",
      "withdraw any consent you have given, including for cookies (use \"Cookie settings\" at the bottom of any page).",
    ],
    closing: [
      `To use any of these rights, email ${PRIVACY_EMAIL}. We may need to confirm who you are first, and will reply within 30 days.`,
      "If you are not happy with how we handle your information, you can complain to the Nigeria Data Protection Commission (ndpc.gov.ng) or to the data-protection authority where you live.",
    ],
  },
  {
    id: "cookies",
    heading: "11. Cookies",
    paragraphs: [
      "Our website and Platform use only the cookies and browser storage needed to keep you signed in and remember your settings. Our campaign pages can also use Meta's marketing cookies, but only if you agree. Our Cookie Policy lists them all.",
    ],
  },
  {
    id: "changes",
    heading: "12. Changes to this policy",
    paragraphs: [
      "We may update this policy as our services or the law change. The date at the top shows when it last changed, and we will tell you about important changes.",
    ],
  },
  {
    id: "contact",
    heading: "13. Contact us",
    paragraphs: [`${COMPANY}, ${ADDRESS}. Email ${PRIVACY_EMAIL} or call ${PHONE}.`],
  },
];

// ─── Cookie Policy ───────────────────────────────────────────────────────────────────────────────────

export const COOKIE_INTRO =
  "This policy explains the cookies and similar browser storage STC Tutors uses, why, and how you can control them.";

export const COOKIE_SECTIONS: LegalSection[] = [
  {
    id: "what",
    heading: "1. What cookies are",
    paragraphs: [
      "Cookies are small files a website saves in your browser. Websites can also save information in your browser's local or session storage. We call all of these \"cookies\" in this policy.",
    ],
  },
  {
    id: "essential",
    heading: "2. Essential cookies (always on)",
    paragraphs: [
      "These are needed for the site to work or to remember choices you made. They do not track you across other websites, so we do not ask before using them.",
    ],
    items: [
      "token (cookie): keeps you signed in. Ends when you sign out or after a period without use (24 hours by default).",
      "stc-cookie-consent (local storage): remembers your cookie choice, for 6 months.",
      "stc-theme and stc-text-scale (local storage): your light or dark mode and text size.",
      "stc-sidebar-collapsed (local storage): whether the menu in your account is collapsed.",
      "stc.residence (local storage): the country you chose, so prices show in the right currency.",
      "stc-web-push-dismissed (local storage): remembers that you turned down browser notifications.",
      "stc_ref (local storage): if you arrive through a link someone shared with you (for example one ending ?ref=TUNDE), we keep only that code, for 30 days, so the person or STC Agent who recommended us is credited if you sign up and pay. It holds nothing about you, is never sent anywhere until you sign up, and is deleted after 30 days.",
      "stc_tutor_application_draft and stc_tutor_application_status (local storage): save a tutor application in progress, so you do not lose your work.",
      "stc-promos-seen, stc.pendingCheckout and stc:cache (session storage, cleared when you close the tab): which offers you have already seen, a checkout in progress, and a short-term copy of data to make pages load faster.",
    ],
  },
  {
    id: "marketing",
    heading: "3. Marketing cookies (only if you agree)",
    paragraphs: [
      "Our campaign pages (web addresses starting stctutors.com/go/) can use the Meta Pixel to measure how well our Facebook and Instagram adverts work. It loads only after you press \"Accept\" in the cookie notice on those pages. If you press \"Reject\", or ignore the notice, it does not load.",
      "If you accept, Meta may set the _fbp and _fbc cookies (kept for up to 90 days) and receive information such as the page you visited, your browser details and, if you sign up on that page, the fact that you signed up. Meta uses this under its own privacy policy (facebook.com/privacy/policy). We do not use marketing cookies anywhere else on our website or inside your account.",
    ],
  },
  {
    id: "third-party",
    heading: "4. Videos and other content from other sites",
    paragraphs: [
      "Some pages and lessons show videos from YouTube or documents from Google Drive. On our public pages a YouTube video loads only when you press play, and we use YouTube's privacy-enhanced mode. Once a video or document from another site is loaded, that site may set its own cookies under its own policy.",
    ],
  },
  {
    id: "control",
    heading: "5. How to change your choice",
    paragraphs: [
      "You can change or withdraw your choice at any time with the cookie settings below or the \"Cookie settings\" link at the bottom of any page. Withdrawing stops the Meta Pixel and deletes the Meta cookies from our site. You can also block or delete cookies in your browser settings, but if you block essential cookies you will not be able to sign in.",
    ],
  },
  {
    id: "contact",
    heading: "6. Contact us",
    paragraphs: [`Questions about cookies? Email ${PRIVACY_EMAIL}.`],
  },
];

// ─── Refund Policy ───────────────────────────────────────────────────────────────────────────────────

export const REFUND_INTRO =
  "This policy explains when you can cancel, what you get back, and how. It does not take away any rights you have under consumer law where you live.";

export const REFUND_SECTIONS: LegalSection[] = [
  {
    id: "fourteen-days",
    heading: "1. Changed your mind? 14 days to cancel",
    paragraphs: [
      "You can cancel any lessons, course, subscription or bootcamp within 14 days of paying, for any reason, and get your money back.",
      "If you asked for classes to start within those 14 days, we take off the cost of the classes already delivered (worked out per class from the price you paid) and refund the rest. Recorded video courses are refunded in full within the 14 days.",
      "We refund to the card or account you paid with, within 14 days of you cancelling. Money you added to your wallet and have not spent can also be refunded within the 14 days.",
    ],
  },
  {
    id: "after-fourteen-days",
    heading: "2. After 14 days",
    paragraphs: [
      "After the first 14 days you can still stop at any time. Classes you have paid for but not yet had are turned into wallet credit, which you can use for any lessons or courses on STC Tutors. Wallet credit does not expire while your account is open.",
      "We pay cash refunds after 14 days only where we or the tutor are at fault (see below) or where the law requires a cash refund.",
    ],
  },
  {
    id: "our-fault",
    heading: "3. When something goes wrong on our side",
    items: [
      "If a tutor does not turn up, a lesson is cancelled by us or the tutor, or a lesson cannot go ahead because of a problem on our side, you can choose a free replacement lesson or a refund for that lesson.",
      "If a service is not provided as described, or with reasonable care and skill, tell us and we will put it right, or give a full or part refund.",
      "If we stop offering a course you have paid for, we will refund the part you have not had.",
    ],
  },
  {
    id: "learner-changes",
    heading: "4. Missed lessons and late changes",
    paragraphs: [
      "If a learner misses a lesson without notice, or cancels or moves it after the notice period shown on the Platform (currently 12 hours for parents and learners), part of that lesson's fee may be kept to pay the tutor for the time they set aside, and the rest is credited to your wallet. You can appeal from your account, and we will refund the kept part if the appeal is upheld.",
    ],
  },
  {
    id: "how",
    heading: "5. How to cancel or ask for a refund",
    paragraphs: [
      `Email ${EMAIL} or use the Complaints or Support section of your account, saying what you want to cancel. We will confirm we have received it. You do not have to give a reason within the first 14 days.`,
      "Referral commission earned on a payment that is later refunded is reversed.",
    ],
  },
  {
    id: "contact",
    heading: "6. Contact us",
    paragraphs: [`${COMPANY}, ${ADDRESS}. Email ${EMAIL} or call ${PHONE}.`],
  },
];

// Plain-text form, for places that show the text in a single scrolling block (the sign-in Terms gate).
export function legalSectionsToText(intro: string, sections: LegalSection[]): string {
  return [
    intro,
    ...sections.map((section) =>
      [
        section.heading,
        ...(section.paragraphs ?? []),
        ...(section.items ?? []).map((item) => `• ${item}`),
        ...(section.closing ?? []),
      ].join("\n\n")
    ),
  ].join("\n\n\n");
}
