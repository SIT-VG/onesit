import type { ComponentChildren } from "preact";
import { Icon } from "../components/Icon";
import { useServiceSection } from "../lib/use-service-section";
import "./support.css";

const sit = "https://www.singaporetech.edu.sg";
const wellness = sit + "/life-at-sit/student-wellness";
const aid = sit + "/admissions/financial-aid";
const contacts = sit + "/contact-us";

const topics = {
  counselling: "Counselling",
  accessibility: "Accessibility Support",
  "financial-aid": "Financial Aid",
  enquiries: "General Enquiries",
};

function Panel({ id, children }: { id: keyof typeof topics; children: ComponentChildren }) {
  return (
    <article class={`support-panel support-${id}`} aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>
        <img src={`/support/${id}.svg`} alt="" width="46" height="46" />
        {topics[id]}
      </h2>
      {children}
    </article>
  );
}

function Contact({
  label,
  phone,
  email,
}: { label: string } & ({ phone: string; email?: never } | { email: string; phone?: never })) {
  const domain = "SingaporeTech.edu.sg";
  return (
    <a
      class="support-contact"
      href={phone ? "tel:+65" + phone.replaceAll(" ", "") : `mailto:${email}@${domain}`}
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path
          d={
            phone
              ? "M5 3h3l2 5-3 2a15 15 0 0 0 7 7l2-3 5 2v3a2 2 0 0 1-2 2C11 20 4 13 3 5a2 2 0 0 1 2-2Z"
              : "M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Zm-1 2 9 7 9-7"
          }
        />
      </svg>
      <span>{label}</span>
      <strong>
        {phone || (
          <>
            {email}@<wbr />
            {domain}
          </>
        )}
      </strong>
    </a>
  );
}

function Resource({ href, children }: { href: string; children: ComponentChildren }) {
  return (
    <a class="support-resource" href={href} target="_blank" rel="noopener noreferrer">
      {children} <Icon name="external" />
      <span class="sr-only"> Opens in a new tab</span>
    </a>
  );
}

function Counselling() {
  return (
    <Panel id="counselling">
      <p>
        SIT students can speak to a counsellor for free, online or on campus. Sessions are
        confidential.
      </p>
      <Contact label="24-hour counselling line" phone="6592 2030" />
      <Contact label="Book an appointment" email="SITCounselling" />
      <p class="support-location">
        <Icon name="pin" /> Wellness Office, Block E6, Level 2M, SIT Punggol
      </p>
      <div class="support-resources">
        <Resource href="https://mindline.sg/sit">
          <span>
            mindline SIT<small>Explore mental health resources for young people.</small>
          </span>
        </Resource>
        <Resource href={wellness}>Student Wellness &amp; peer support</Resource>
      </div>
    </Panel>
  );
}

function Accessibility() {
  return (
    <Panel id="accessibility">
      <p>
        Ask the Office of SITizen Experience about campus access, wellbeing or funding for
        assistive devices.
      </p>
      <Contact label="Request a consultation" email="DI" />
      <h3>Exam arrangements</h3>
      <p>
        Declare any medical conditions or disabilities to the Registrar’s Office at
        matriculation, before your first semester. Contact the Registrar to discuss exam
        arrangements.
      </p>
      <Contact label="Registrar’s Office" phone="6592 2091" />
      <Contact label="Exam enquiries" email="Registrar" />
    </Panel>
  );
}

function FinancialAid() {
  return (
    <Panel id="financial-aid">
      <p>
        For tuition fees, check the MOE Tuition Grant and student loans. For living costs, look
        at the SIT Bursary and government or donor bursaries.
      </p>
      <div class="support-resources">
        <Resource href={aid}>SIT financial aid schemes &amp; deadlines</Resource>
        <Resource href={aid + "/emergency-funds-grants"}>
          <span>
            Emergency funds and grants
            <small>For unexpected financial hardship during your studies.</small>
          </span>
        </Resource>
      </div>
      <details>
        <summary>
          <Icon name="book" /> How to apply in IN4SIT <Icon name="chevron" />
        </summary>
        <ol>
          <li>
            After matriculation, check the application dates for the academic year. Prepare the
            documents on SIT’s checklist.
          </li>
          <li>
            For full-time undergraduate bursaries and scholarships, open{" "}
            <strong>Financial Aid and Scholarships</strong> in IN4SIT and choose{" "}
            <strong>New Application</strong>.
          </li>
          <li>
            Complete the form, upload your documents and submit. Check your SIT email for the
            outcome. Apply again each academic year.
          </li>
        </ol>
        <Resource href={sit + "/media/supporting-documents-guide"}>
          Document checklist (PDF)
        </Resource>
        <Resource href={sit + "/media/system-user-guide"}>Application guide (PDF)</Resource>
        <Resource href="https://in4sit.singaporetech.edu.sg/">Open IN4SIT</Resource>
      </details>
      <Contact label="Financial aid enquiries" phone="6592 1136" />
      <Contact label="Bursaries & scholarships" email="FAS" />
      <p class="support-note">
        Need a laptop? The Office of SITizen Experience offers laptop support to eligible
        undergraduates, subject to availability.
      </p>
      <Contact label="Laptop support" email="OSE" />
    </Panel>
  );
}

function Enquiries() {
  return (
    <Panel id="enquiries">
      <p>SIT offices open from 9am to 5pm, Monday to Friday, excluding public holidays.</p>
      <Contact label="SIT main line" phone="6592 1189" />
      <Contact label="Estates enquiries" phone="6592 8511" />
      <p class="support-note">
        SIT lists 6592 8511 as the IT Helpdesk. Ask for Estates when you call.
      </p>
      <div class="support-resources">
        <Resource href={contacts + "/office-directory"}>SIT Office Directory</Resource>
        <Resource href={contacts}>Contact SIT &amp; browse FAQs</Resource>
      </div>
      <details>
        <summary>
          <Icon name="grid" /> More office contacts <Icon name="chevron" />
        </summary>
        <Contact label="Student activities & insurance" email="OSE" />
        <Contact label="Fees, billing & GIRO" email="StudentFinance" />
        <Contact label="Facilities bookings" email="SIT.EST.Leasing_Enquiry" />
        <Contact label="Accounts & software" email="ITHelpdesk" />
        <Resource href={sit + "/admissions/undergraduate/matriculation/contact-us"}>
          Matriculation contacts
        </Resource>
      </details>
    </Panel>
  );
}

export default function Support() {
  useServiceSection(".support-page");
  return (
    <div class="page support-page">
      <a class="back-link" href="/services">
        <Icon name="back" /> All services
      </a>
      <div class="page-heading">
        <h1>Support &amp; Financial Aid</h1>
      </div>
      <nav class="support-nav" aria-label="Support topics">
        {Object.entries(topics).map(([id, title]) => (
          <a href={"#" + id} key={id}>
            {id === "accessibility" ? "Accessibility" : title}
            <Icon name="arrow" />
          </a>
        ))}
      </nav>
      <div class="support-grid">
        <Counselling />
        <Accessibility />
        <FinancialAid />
        <Enquiries />
      </div>
    </div>
  );
}
