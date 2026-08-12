/** Single source of truth — facts verified against the supplied resume only. */

export const person = {
  name: "Shubham Singh Tomar",
  firstName: "Shubham",
  role: "Tech Analyst",
  focus: ["Networking", "Microsoft 365 & Azure", "System Administration", "Project Management"],
  location: "New Delhi, India",
  email: "shubhamtomar68@gmail.com",
  emailLabel: "Email me",
  /** Display + dial numbers — WhatsApp uses India only (`whatsappE164`). */
  phones: [
    {
      region: "India",
      flag: "🇮🇳",
      display: "+91 88605 32368",
      tel: "+918860532368",
    },
    {
      region: "Canada",
      flag: "🇨🇦",
      display: "+1 272 359 0755",
      tel: "+12723590755",
    },
  ] as const,
  linkedin: "https://www.linkedin.com/in/shubhamstomar/",
  linkedinLabel: "Let's Connect",
  resumeHref: "/Shubham_Singh_Tomar_Resume.docx",
  /** Digits only, country code included (India +91). WhatsApp stays on this number only. */
  whatsappE164: "918860532368",
  whatsappMessage:
    "Hi Shubham, I found your portfolio and would like to connect regarding an opportunity.",
  brandLine: "Enterprise networks. Microsoft clouds. Measurable operations.",
  /** Hero serif brand line — animated as staggered clauses. */
  brandPhrases: [
    "Enterprise networks.",
    "Microsoft clouds.",
    "Measurable operations.",
  ] as const,
  brandStatement:
    "I stabilize and improve the systems that keep global teams connected—routing fabrics, Microsoft 365 estates, and the service workflows that protect SLA.",
  shortBio:
    "A Tech Analyst shaped by enterprise network operations, Microsoft Line-of-Business support, and project-discipline from global delivery environments. Curious about how infrastructure, process, and people intersect—and stubborn about making that intersection measurable.",
};

/** WhatsApp deep link with editable prefilled message from `person`. */
export function whatsappHref() {
  return `https://wa.me/${person.whatsappE164}?text=${encodeURIComponent(person.whatsappMessage)}`;
}

/** Hero meta row — static labels under the CTAs (tone drives accent hierarchy). */
export const heroMeta = [
  { id: "role", label: "Tech Analyst", tone: "role" },
  { id: "domains", label: "Microsoft 365 · Azure · Networking", tone: "domains" },
  { id: "sla", label: "SLA-critical operations", tone: "sla" },
] as const;

export const nav = [
  { id: "identity", label: "Identity" },
  { id: "think", label: "Think" },
  { id: "systems", label: "Systems" },
  { id: "impact", label: "Impact" },
  { id: "toolkit", label: "Toolkit" },
  { id: "trajectory", label: "Path" },
  { id: "connect", label: "Connect" },
] as const;

export type ThinkPrinciple = {
  code: string;
  title: string;
  body: string;
  /** Flip-side detail — résumé themes only, no invented KPIs. */
  detail: string;
};

export const thinkPrinciples: ThinkPrinciple[] = [
  {
    code: "01",
    title: "Stabilize first",
    body: "Restore service, protect SLA, then dig for the structural cause—not the other way around.",
    detail:
      "SLA-critical support work taught this order: restore the user, then chase root cause—whether Microsoft LOB incidents or high-volume remote restorals.",
  },
  {
    code: "02",
    title: "Make the invisible visible",
    body: "Knowledge bases, HLD/LLD notes, and clear handoffs turn tribal fixes into repeatable operations.",
    detail:
      "Published troubleshooting guides and service procedures turn one-off fixes into team assets—the same documentation habit behind HLD/LLD and config clarity.",
  },
  {
    code: "03",
    title: "Measure the loop",
    body: "First-call fix rate, within-SLA closure, and throughput gains are how I know a process actually improved.",
    detail:
      "The Impact board holds the résumé numbers: within-SLA closure, first-call fix, and throughput/turnaround gains documented across roles—not vanity metrics.",
  },
  {
    code: "04",
    title: "Operate across layers",
    body: "From L2/L3 fabrics and Arista environments to Exchange Online and Intune—problems rarely stay in one layer.",
    detail:
      "The path runs from AT&T overlay troubleshooting and Arista site admin into Microsoft 365 Line-of-Business—routing fabric one week, mailbox estate the next.",
  },
];

export type CaseStudy = {
  id: string;
  flagship?: boolean;
  chapter: string;
  company: string;
  role: string;
  period: string;
  place: string;
  problem: string;
  objective: string;
  system: string;
  technology: string[];
  thinking: string;
  result: string;
  roleDetail: string;
  metrics: { label: string; value: string; detail: string }[];
};

export const caseStudies: CaseStudy[] = [
  {
    id: "att-network",
    flagship: true,
    chapter: "Flagship",
    company: "Tech Mahindra Ltd.",
    role: "Subject Matter Expert (L2)",
    period: "Dec 2021 – Apr 2023",
    place: "Uttar Pradesh, India",
    problem:
      "A multi-region AT&T network program needed reliable L2 troubleshooting across VXLAN, EVPN, BGP, and VPN configurations spanning APAC, EMEA, and North America.",
    objective:
      "Raise ticket turnaround quality while keeping complex routing and overlay issues diagnosable for a distributed support team.",
    system:
      "L2 SME support for AT&T network operations—protocol troubleshooting, documented procedures, Lean Six Sigma–aligned delivery, and coaching for new hires.",
    technology: ["VXLAN", "EVPN", "BGP", "VPN", "Lean Six Sigma"],
    thinking:
      "Global overlays fail in patterns. Capturing those patterns in procedures and training shortens the path from symptom to root cause.",
    result:
      "Documented IT service procedures and coaching for new hires shortened ticket turnaround by 20% across a 16-month engagement covering 3 regions and 4 protocol areas.",
    roleDetail:
      "Owned technical troubleshooting for the AT&T network project, authored service procedures, coached new hires, and steered milestones with Lean Six Sigma methods.",
    metrics: [
      {
        label: "Ticket turnaround",
        value: "−20%",
        detail:
          "Documented IT service procedures and coaching for new hires shortened ticket turnaround on the AT&T network program.",
      },
      {
        label: "Regions",
        value: "3",
        detail: "L2 SME coverage spanned APAC, EMEA, and North America for the multi-region AT&T engagement.",
      },
      {
        label: "Protocol areas",
        value: "4",
        detail: "Troubleshooting focused on VXLAN, EVPN, BGP, and VPN configurations across the overlay fabric.",
      },
      {
        label: "Engagement",
        value: "16 mo",
        detail: "Dec 2021 – Apr 2023 as Subject Matter Expert (L2) at Tech Mahindra on the AT&T network project.",
      },
    ],
  },
  {
    id: "microsoft-lob",
    chapter: "Live",
    company: "Concentrix Pvt. Ltd.",
    role: "Senior Technical Advisor",
    period: "Apr 2025 – Present",
    place: "Remote",
    problem:
      "Microsoft Line-of-Business workloads need high within-SLA closure, clear escalation paths, and reusable knowledge for recurring faults.",
    objective:
      "Protect SLA and CSAT while improving team throughput through better diagnosis and documentation.",
    system:
      "Advisory support across Exchange Online, Outlook, SharePoint Online, OneDrive, and Office apps—paired with Azure/M365 cross-training and knowledge-base publishing.",
    technology: [
      "Exchange Online",
      "SharePoint Online",
      "OneDrive",
      "Azure",
      "Microsoft 365",
      "Service desk",
    ],
    thinking:
      "When the same fault pattern repeats, the fix belongs in a guide—not only in a closed ticket.",
    result:
      "Closing 98% of cases inside SLA across 5 Microsoft 365 workloads; troubleshooting guides lifted team throughput by 20%.",
    roleDetail:
      "Handle Microsoft LOB incidents, collaborate with Microsoft internal teams, direct Level 2 handoffs, and publish knowledge-base articles.",
    metrics: [
      {
        label: "Within-SLA closure",
        value: "98%",
        detail:
          "Microsoft LOB advisory at Concentrix—cases closed inside SLA across Exchange Online and related M365 workloads.",
      },
      {
        label: "Throughput gain",
        value: "+20%",
        detail: "Troubleshooting guides published to the knowledge base lifted team throughput on recurring faults.",
      },
      {
        label: "M365 workloads",
        value: "5",
        detail:
          "Support span includes Exchange Online, Outlook, SharePoint Online, OneDrive, and Office apps.",
      },
      {
        label: "Cloud stacks",
        value: "2",
        detail: "Azure/M365 cross-training paired with Line-of-Business incident work on the live engagement.",
      },
    ],
  },
  {
    id: "dell-na",
    chapter: "Scale",
    company: "Concentrix Pvt. Ltd.",
    role: "Senior Technical Support Advisor",
    period: "Dec 2020 – Dec 2021",
    place: "Gurugram, Haryana, India",
    problem:
      "Dell North America users needed fast remote resolution across hardware, Windows, Office, mobile devices, EMS servers, and IP telephony.",
    objective:
      "Sustain high first-call fix and within-SLA closure while escalating only what truly needs Level 2.",
    system:
      "High-volume remote support and ticketing triage for the Dell North America project.",
    technology: [
      "Windows",
      "Office",
      "iOS",
      "Android",
      "EMS / VXLAN / VLAN",
      "IP telephony",
      "Ticketing",
    ],
    thinking:
      "Volume rewards clean triage: resolve what you can on first contact, escalate with context.",
    result:
      "Closed 2,500+ cases (+25% user satisfaction), brought 99% of contacts to closure inside SLA, and held a 95% first-call fix rate.",
    roleDetail:
      "Owned end-user technical resolution for Dell NA, restored remote access across devices and telephony, and triaged escalations to Level 2.",
    metrics: [
      {
        label: "Cases closed",
        value: "2,500+",
        detail:
          "High-volume remote support for Dell North America—end-user resolution across devices, apps, and telephony.",
      },
      {
        label: "Within SLA",
        value: "99%",
        detail: "Brought contacts to closure inside SLA on the Dell NA project while triaging true Level 2 needs.",
      },
      {
        label: "First-call fix",
        value: "95%",
        detail: "Resolved on first contact wherever possible—clean triage before escalation with context.",
      },
      {
        label: "Satisfaction",
        value: "+25%",
        detail: "User satisfaction lift recorded alongside the 2,500+ cases closed on Dell North America.",
      },
    ],
  },
  {
    id: "arista-admin",
    chapter: "Infra",
    company: "Consult Sarthi",
    role: "IT Admin",
    period: "Jun 2023 – Dec 2023",
    place: "Caledon, Canada",
    problem:
      "Site network infrastructure required disciplined configuration, UAT on changes, and a path to vendor TAC when defects crossed local capacity.",
    objective:
      "Keep switches, routers, and firewalls healthy through controlled deployments and automation-assisted diagnostics.",
    system:
      "Hands-on network administration with Arista monitoring, patching/firmware UAT, and API automation scripts.",
    technology: ["Arista", "Switches", "Routers", "Firewalls", "UAT", "APIs"],
    thinking:
      "Change without UAT is gambling. Automation belongs where diagnosis repeats.",
    result:
      "Implemented 3 network layers with security policies; executed UAT across 3 workstreams; cleared complex cases with Arista TAC across hardware and software defect classes.",
    roleDetail:
      "Configured and administered site network gear, performed UAT and monitoring, built API scripts, and liaised with Arista TAC.",
    metrics: [
      {
        label: "Network layers",
        value: "3",
        detail:
          "Implemented site network layers with security policies across switches, routers, and firewalls at Consult Sarthi.",
      },
      {
        label: "UAT workstreams",
        value: "3",
        detail: "Executed UAT across three workstreams before promoting patching and firmware changes.",
      },
      {
        label: "Defect classes",
        value: "2",
        detail: "Cleared complex cases with Arista TAC across hardware and software defect classes.",
      },
    ],
  },
];

export type ImpactStat = {
  value: string;
  label: string;
  context: string;
  /** Extra factual line shown on tap/click — résumé-grounded only. */
  detail: string;
};

export const impactStats: ImpactStat[] = [
  {
    value: "98%",
    label: "Within-SLA closure",
    context: "Microsoft LOB · Concentrix",
    detail:
      "Senior Technical Advisor role—closing Microsoft Line-of-Business cases inside SLA across 5 M365 workloads.",
  },
  {
    value: "2,500+",
    label: "Cases closed",
    context: "Dell North America · Concentrix",
    detail:
      "High-volume remote support for Dell NA; engagement also recorded +25% user satisfaction.",
  },
  {
    value: "95%",
    label: "First-call fix rate",
    context: "Dell North America",
    detail:
      "Resolved on first contact wherever possible; 99% of contacts still closed inside SLA on the same project.",
  },
  {
    value: "20%",
    label: "Throughput / turnaround gains",
    context: "Documented in two roles",
    detail:
      "Tech Mahindra · AT&T: ticket turnaround −20% via procedures/coaching. Concentrix: KB guides +20% team throughput.",
  },
  {
    value: "3",
    label: "Global regions",
    context: "AT&T network · Tech Mahindra",
    detail:
      "L2 SME coverage across APAC, EMEA, and North America for VXLAN, EVPN, BGP, and VPN overlays.",
  },
  {
    value: "100%",
    label: "Inspection pass rate",
    context: "Fortinos department ops",
    detail:
      "Department supervision at Fortinos—hard inventory and compliance metrics under real operational load.",
  },
];

export type ToolkitSkill = {
  name: string;
  /** Short factual blurb grounded in roles/case studies — not a certification claim. */
  blurb: string;
};

export type ToolkitDomain = {
  domain: string;
  signal: string;
  items: ToolkitSkill[];
};

export const toolkit: ToolkitDomain[] = [
  {
    domain: "Networking",
    signal: "Fabric & overlay",
    items: [
      {
        name: "TCP/IP",
        blurb: "Baseline for L2 diagnosis across AT&T multi-region overlays and Dell remote access restorals.",
      },
      {
        name: "OSPF",
        blurb: "Routing protocol in the networking fabric map—alongside BGP and L2/L3 work from enterprise ops.",
      },
      {
        name: "BGP",
        blurb: "Core protocol area on the Tech Mahindra · AT&T engagement spanning APAC, EMEA, and North America.",
      },
      {
        name: "EVPN",
        blurb: "Overlay control-plane work on the AT&T network program—paired with VXLAN and documented procedures.",
      },
      {
        name: "VXLAN",
        blurb: "Data-plane overlay troubleshooting for AT&T; also surfaced in Dell NA EMS / VXLAN / VLAN triage.",
      },
      {
        name: "MLAG",
        blurb: "Switching redundancy concept in the fabric map—relevant to Arista site admin and L2/L3 ops.",
      },
      {
        name: "VLAN",
        blurb: "Segmentation work across AT&T fabric support and Dell NA device / EMS network triage.",
      },
      {
        name: "L2/L3",
        blurb: "Subject Matter Expert (L2) scope at Tech Mahindra—protocol troubleshooting across routing and overlays.",
      },
      {
        name: "Arista",
        blurb: "Consult Sarthi IT Admin: monitoring, patching/firmware UAT, API scripts, and Arista TAC handoffs.",
      },
      {
        name: "Firewalls",
        blurb: "Site network administration—switches, routers, and firewalls with security policies across 3 layers.",
      },
      {
        name: "VPN",
        blurb: "AT&T overlay troubleshooting area alongside VXLAN, EVPN, and BGP across three global regions.",
      },
    ],
  },
  {
    domain: "Microsoft Cloud",
    signal: "Identity & productivity",
    items: [
      {
        name: "Exchange Online",
        blurb: "Primary Microsoft LOB workload at Concentrix—incidents closed inside SLA with Microsoft collaboration.",
      },
      {
        name: "SharePoint Online",
        blurb: "LOB advisory scope at Concentrix; recurring faults captured in reusable knowledge-base guides.",
      },
      {
        name: "OneDrive",
        blurb: "One of five M365 workloads supported in the current Senior Technical Advisor role.",
      },
      {
        name: "Teams",
        blurb: "Microsoft productivity surface in the cloud map—adjacent to Exchange, SharePoint, and Office LOB work.",
      },
      {
        name: "Azure",
        blurb: "Cross-training alongside M365 LOB at Concentrix; two cloud stacks called out on that engagement.",
      },
      {
        name: "Active Directory",
        blurb: "Identity foundation in the Microsoft cloud map—paired with Intune, EMS, and access controls.",
      },
      {
        name: "Intune",
        blurb: "Endpoint management in the Microsoft cloud map—alongside EMS and Conditional Access controls.",
      },
      {
        name: "EMS",
        blurb: "Named in Dell NA remote support scope (EMS / VXLAN / VLAN) and the Microsoft endpoint map.",
      },
      {
        name: "MFA",
        blurb: "Access-hardening control in the Microsoft identity & productivity capability map.",
      },
      {
        name: "Conditional Access",
        blurb: "Policy layer for Microsoft identity and device access within the cloud capability map.",
      },
      {
        name: "DLP",
        blurb: "Data-protection control in the Microsoft 365 capability map—governance beside LOB reliability.",
      },
    ],
  },
  {
    domain: "Operations",
    signal: "Service reliability",
    items: [
      {
        name: "Service desk",
        blurb: "High-volume remote support for Dell NA and Microsoft LOB advisory—triage, escalate, document.",
      },
      {
        name: "SLA reporting",
        blurb: "Measured outcomes: 99% Dell within-SLA, 98% Microsoft LOB within-SLA, 95% first-call fix.",
      },
      {
        name: "UAT",
        blurb: "Consult Sarthi: executed UAT across 3 workstreams before network change promotion.",
      },
      {
        name: "OS patching",
        blurb: "Infrastructure hygiene in the operations map—paired with Arista monitoring and controlled change.",
      },
      {
        name: "Firmware upgrades",
        blurb: "Consult Sarthi: patching/firmware UAT before promoting network changes.",
      },
      {
        name: "PowerShell",
        blurb: "Admin automation in the operations map—alongside API scripts built during Arista site admin.",
      },
      {
        name: "RDP",
        blurb: "Remote access tool in the Dell North America high-volume support toolkit.",
      },
      {
        name: "Remote Assist",
        blurb: "Guided remote help channel for Dell NA end-user restorals across devices and apps.",
      },
      {
        name: "LogMeIn",
        blurb: "Remote session tool in the Dell North America support operations toolkit.",
      },
      {
        name: "IP telephony",
        blurb: "Dell NA support scope—restored access across devices and IP telephony alongside EMS triage.",
      },
      {
        name: "Lean Six Sigma",
        blurb: "Delivery method on the AT&T network program; also studied in Global Project Management at Loyalist.",
      },
    ],
  },
  {
    domain: "Analytics & Docs",
    signal: "Insight & clarity",
    items: [
      {
        name: "Power BI",
        blurb: "Analytics capability in the docs map; Power BI PL-300 appears on the certification list.",
      },
      {
        name: "Tableau",
        blurb: "Visualization toolset in the analytics map—alongside reporting discipline from delivery roles.",
      },
      {
        name: "HLD / LLD",
        blurb: "Design notes that turn tribal fixes into repeatable operations—core to the Think principles.",
      },
      {
        name: "Knowledge bases",
        blurb: "Published guides at Concentrix lifted team throughput 20%; procedures at Tech Mahindra cut turnaround 20%.",
      },
      {
        name: "Config records",
        blurb: "Change and configuration clarity for network UAT, Arista TAC cases, and service handoffs.",
      },
    ],
  },
];

export const trajectory = [
  {
    period: "2019 – 2020",
    title: "Airport operations",
    org: "InterGlobe Aviation (IndiGo)",
    note: "Service protocols, passenger systems, CRM and POS—learned pressure, clarity, and customer ownership.",
  },
  {
    period: "2020 – 2021",
    title: "High-volume technical support",
    org: "Concentrix · Dell North America",
    note: "2,500+ cases, 99% within-SLA, 95% first-call fix—scale teaches triage discipline.",
  },
  {
    period: "2021 – 2023",
    title: "Network SME",
    org: "Tech Mahindra · AT&T",
    note: "Global overlay troubleshooting across VXLAN, EVPN, BGP, VPN—and procedures that cut turnaround 20%.",
  },
  {
    period: "2023 – 2024",
    title: "Infra + project education",
    org: "Consult Sarthi · Loyalist College",
    note: "Arista network administration in Canada; Ontario College Graduate Certificate in Global Project Management.",
  },
  {
    period: "2023 – 2025",
    title: "Operations leadership",
    org: "Fortinos",
    note: "Department supervision with hard inventory and compliance metrics—process under real operational load.",
  },
  {
    period: "2025 – Present",
    title: "Microsoft LOB advisor",
    org: "Concentrix",
    note: "Exchange Online through M365 estates at 98% within-SLA—documentation that lifts team throughput 20%.",
  },
];

export const education = [
  {
    school: "Loyalist College in Toronto",
    credential: "Ontario College Graduate Certificate, Global Project Management",
    period: "May 2023 – Dec 2024",
    place: "Toronto, Canada",
    detail: "Project Management, Risk Management, Change Management, Lean Six Sigma, Microsoft Project",
  },
  {
    school: "Ansal University",
    credential: "Bachelor of Technology, Electronics and Communication Engineering",
    period: "2014 – 2018",
    place: "Haryana, India",
    detail: "Circuit design, microprocessors/microcontrollers, semiconductors, radar and television systems",
  },
];

export type Certification = {
  name: string;
  /** Well-known cert scope mapped to résumé domains — not a claim of exam dates/scores. */
  blurb: string;
};

export const certifications: Certification[] = [
  {
    name: "Cisco CCNA",
    blurb: "Routing, switching, and IP foundations—aligned with L2/L3 fabric and overlay work on the résumé.",
  },
  {
    name: "Microsoft 365 Administrator (MS-102)",
    blurb: "Tenant admin for identity, Exchange, SharePoint, and Teams—maps to Microsoft LOB advisory work.",
  },
  {
    name: "Microsoft Endpoint Administrator (MD-102)",
    blurb: "Modern endpoint management (Intune/Autopilot path)—pairs with Windows/device support experience.",
  },
  {
    name: "Microsoft Azure Administrator (AZ-104)",
    blurb: "Azure compute, networking, identity, and storage ops—supports the Azure/M365 cross-training thread.",
  },
  {
    name: "Microsoft Azure Fundamentals (AZ-900)",
    blurb: "Cloud concepts and Azure services literacy—foundation under the Azure administrator track.",
  },
  {
    name: "Google Associate Cloud Engineer",
    blurb: "Deploy and operate workloads on Google Cloud—broadens multi-cloud operational fluency.",
  },
  {
    name: "Power BI (PL-300)",
    blurb: "Model, visualize, and share data in Power BI—analytics capability called out in the toolkit map.",
  },
  {
    name: "CompTIA Cybersecurity",
    blurb: "Security operations fundamentals—threat, access, and hardening literacy for SLA-critical estates.",
  },
  {
    name: "IBM IT Support",
    blurb: "End-user support workflows and triage discipline—echoes high-volume service desk chapters.",
  },
  {
    name: "IBM IT Project Manager",
    blurb: "Delivery planning and stakeholder cadence—complements global project-management education.",
  },
  {
    name: "Google Data Analytics",
    blurb: "Data cleaning, analysis, and storytelling—supports measurable ops and reporting habits.",
  },
  {
    name: "Google Project Management",
    blurb: "Agile/waterfall delivery practices—pairs with the Ontario Global Project Management certificate.",
  },
  {
    name: "Salesforce Associate",
    blurb: "CRM platform fundamentals—customer and case-context literacy adjacent to service operations.",
  },
  {
    name: "Salesforce AI Associate",
    blurb: "Responsible AI features on Salesforce—awareness of assisted workflows in modern CRM stacks.",
  },
];

/** Short factual tips for case-study tech tags — résumé domains only, no invented KPIs. */
export const techTagHints: Record<string, string> = {
  "Exchange Online": "Microsoft LOB mail stack—incidents, mailbox health, and escalation paths.",
  "SharePoint Online": "Collaboration sites and LOB content workflows inside the M365 estate.",
  OneDrive: "File sync and sharing layer supported alongside SharePoint in Microsoft LOB work.",
  Azure: "Cloud stack called out with M365 cross-training on the Concentrix engagement.",
  "Microsoft 365": "LOB advisory span across Exchange, Outlook, SharePoint, OneDrive, and Office apps.",
  "Service desk": "Ticket triage, within-SLA closure, and knowledge-base publishing discipline.",
  VXLAN: "Overlay fabric technology from the AT&T network project chapter.",
  EVPN: "Control-plane pairing with VXLAN on the enterprise network engagement.",
  BGP: "Routing protocol work tied to large-scale network operations.",
  VPN: "Remote access and site connectivity in the network ops toolkit.",
  "Lean Six Sigma": "Process discipline used while steering milestones and coaching new hires.",
  Windows: "End-user OS restoration and remote fix work on Dell North America support.",
  Office: "Desktop productivity suite troubleshooting in high-volume remote support.",
  iOS: "Mobile device support path on the Dell NA engagement.",
  Android: "Mobile device support path on the Dell NA engagement.",
  "EMS / VXLAN / VLAN": "Enterprise mobility and network segments encountered in remote restorals.",
  "IP telephony": "Voice/telephony restore and triage on Dell North America contacts.",
  Ticketing: "Case workflow and escalation hygiene under volume SLA pressure.",
  Arista: "Switch/router administration from the Canadian Arista training chapter.",
  Switches: "Campus/data-center switching in the infra education and ops path.",
  Routers: "IP routing gear alongside switch and firewall administration.",
  Firewalls: "Perimeter and segmentation devices in the network admin toolkit.",
  UAT: "User-acceptance validation paired with delivery and cutover discipline.",
  APIs: "Integration touchpoints called out in infra/project delivery work.",
};

export function techTagHint(tag: string) {
  return techTagHints[tag] ?? "Technology from this engagement—see the case panels for how it was used.";
}

export const preloaderTokens = ["DATA", "NETWORKS", "CLOUD", "OPERATIONS", "SLA"] as const;

export type PreloaderFloat = {
  id: string;
  label: string;
  kind: "skill" | "edu" | "brand";
  /** Desktop placement (% of field) — keep outside the center name safe-zone */
  x: number;
  y: number;
  /** Entrance delay within the active phase (seconds) */
  delay: number;
  drift: number;
  depth: number;
  /** 1 = first half (~0–1.75s); 2 = second half (~1.75–3.5s) */
  phase: 1 | 2;
  /** Hide on narrow viewports to keep the field calm */
  mobileHide?: boolean;
};

/**
 * Ring of résumé-grounded floats around a clear center safe-zone
 * (~30–70% x, ~34–66% y) reserved for Portfolio boot + tokens + name.
 * Education: short college · credential only.
 * Delays are relative to when that phase turns on.
 */
export const preloaderFloats: PreloaderFloat[] = [
  // Phase 1 — early orbit while name + brand tokens land
  { id: "bgp", label: "BGP", kind: "skill", x: 10, y: 18, delay: 0.08, drift: 5.8, depth: 0.9, phase: 1 },
  {
    id: "evpn",
    label: "EVPN",
    kind: "skill",
    x: 90,
    y: 20,
    delay: 0.22,
    drift: 6.1,
    depth: 0.9,
    phase: 1,
    mobileHide: true,
  },
  { id: "vxlan", label: "VXLAN", kind: "skill", x: 12, y: 80, delay: 0.38, drift: 5.6, depth: 0.86, phase: 1 },
  {
    id: "azure",
    label: "Azure",
    kind: "skill",
    x: 88,
    y: 78,
    delay: 0.52,
    drift: 5.9,
    depth: 0.88,
    phase: 1,
  },
  {
    id: "exo",
    label: "Exchange Online",
    kind: "skill",
    x: 50,
    y: 11,
    delay: 0.65,
    drift: 6.4,
    depth: 0.82,
    phase: 1,
    mobileHide: true,
  },

  // Phase 2 — denser cinema + short edu chips
  {
    id: "ps",
    label: "PowerShell",
    kind: "skill",
    x: 8,
    y: 42,
    delay: 0.05,
    drift: 5.4,
    depth: 0.8,
    phase: 2,
    mobileHide: true,
  },
  {
    id: "intune",
    label: "Intune",
    kind: "skill",
    x: 92,
    y: 44,
    delay: 0.12,
    drift: 5.5,
    depth: 0.8,
    phase: 2,
    mobileHide: true,
  },
  {
    id: "pbi",
    label: "Power BI",
    kind: "skill",
    x: 22,
    y: 12,
    delay: 0.2,
    drift: 5.7,
    depth: 0.78,
    phase: 2,
    mobileHide: true,
  },
  {
    id: "arista",
    label: "Arista",
    kind: "skill",
    x: 78,
    y: 12,
    delay: 0.28,
    drift: 5.6,
    depth: 0.8,
    phase: 2,
  },
  {
    id: "ccna",
    label: "CCNA",
    kind: "skill",
    x: 20,
    y: 84,
    delay: 0.36,
    drift: 5.3,
    depth: 0.82,
    phase: 2,
  },
  {
    id: "m365",
    label: "Microsoft 365",
    kind: "skill",
    x: 80,
    y: 84,
    delay: 0.44,
    drift: 5.8,
    depth: 0.78,
    phase: 2,
    mobileHide: true,
  },
  {
    id: "spo",
    label: "SharePoint Online",
    kind: "skill",
    x: 66,
    y: 72,
    delay: 0.52,
    drift: 5.5,
    depth: 0.76,
    phase: 2,
    mobileHide: true,
  },
  {
    id: "edu-gpm",
    label: "Loyalist College · GPM",
    kind: "edu",
    x: 82,
    y: 30,
    delay: 0.1,
    drift: 7.2,
    depth: 1,
    phase: 2,
  },
  {
    id: "edu-btech",
    label: "Ansal University · B.Tech ECE",
    kind: "edu",
    x: 18,
    y: 66,
    delay: 0.22,
    drift: 7,
    depth: 1,
    phase: 2,
  },
];
