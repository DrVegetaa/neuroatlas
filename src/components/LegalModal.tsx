import { useLegalStore, LegalTab } from "../store/useLegalStore";
import { UI } from "../theme";

const CONTACT_EMAIL = ["hussain_almoathen", "yahoo.com"].join("@");

const TABS: { id: LegalTab; label: string }[] = [
  { id: "acknowledgements", label: "Acknowledgements" },
  { id: "terms",            label: "Terms of Use" },
  { id: "privacy",          label: "Privacy & Cookies" },
  { id: "accessibility",    label: "Accessibility" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{
        fontSize: 12, fontWeight: 700, color: UI.accent,
        letterSpacing: "0.07em", textTransform: "uppercase",
        marginBottom: 10, paddingBottom: 6,
        borderBottom: `1px solid ${UI.tileBorder}`,
      }}>
        {title}
      </div>
      <div style={{ fontSize: 12, lineHeight: 1.85, color: UI.textSub }}>
        {children}
      </div>
    </div>
  );
}

function P({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <p style={{ margin: "0 0 10px", ...style }}>{children}</p>;
}

function Li({ children }: { children: React.ReactNode }) {
  return <li style={{ marginBottom: 5 }}>{children}</li>;
}

function Ul({ children }: { children: React.ReactNode }) {
  return <ul style={{ margin: "6px 0 10px 16px", padding: 0 }}>{children}</ul>;
}

// Acknowledgements

function AcknowledgementsContent() {
  return (
    <>
      {/* Prominent summary box */}
      <div style={{
        padding: "14px 16px", marginBottom: 28,
        background: "rgba(95,168,211,0.07)",
        border: `1px solid ${UI.accent}30`,
        borderLeft: `3px solid ${UI.accent}`,
        borderRadius: "0 6px 6px 0",
        fontSize: 12, lineHeight: 1.75, color: UI.textSub,
      }}>
        <strong style={{ color: UI.text, display: "block", marginBottom: 6 }}>
          Please read before using NeuroAtlas
        </strong>
        NeuroAtlas is an educational illustration tool. All content — 3D models, disease
        visualisations, neural pathway diagrams, clinical scale demonstrations, and text —
        is provided for learning purposes only. It is not a medical device, does not
        constitute medical advice, and must not be used for self-diagnosis, self-treatment,
        or any clinical decision-making. Information may not be accurate, current, or
        complete. NeuroAtlas accepts no responsibility for misuse.
      </div>

      <Section title="Nature of Content — Educational Illustrations">
        <P>
          All content on NeuroAtlas — including the 3D brain model, anatomical
          visualisations, disease overlays, neural pathway diagrams, clinical scale
          demonstrations, cognitive games, and all descriptive text — consists of{" "}
          <strong style={{ color: UI.text }}>educational illustrations and reference material</strong>{" "}
          only. This content:
        </P>
        <Ul>
          <Li>Is derived from general neuroscientific and medical education literature</Li>
          <Li>Represents simplified educational models, not patient-specific or clinically verified data</Li>
          <Li>Includes illustrative approximations of anatomical structures that may not reflect every individual's anatomy</Li>
          <Li>Is stylised for visibility and educational clarity, not surgical or diagnostic precision</Li>
          <Li>May not represent the most current clinical evidence, guidelines, or best practice at any given time</Li>
        </Ul>
        <P>
          The 3D brain model is sourced from the Z-Anatomy open anatomy project
          (CC BY-SA 4.0) and is an educational atlas illustration, not a clinical
          reference image. It is not derived from or representative of any individual
          patient's anatomy.
        </P>
      </Section>

      <Section title="Not for Self-Diagnosis or Self-Treatment">
        <P>
          The medical and health information on this site is provided as an{" "}
          <strong style={{ color: UI.text }}>information resource only</strong> and is{" "}
          <strong style={{ color: UI.text }}>
            not to be used or relied on for any diagnostic or treatment purposes
          </strong>.
        </P>
        <P>
          NeuroAtlas does not and is not meant to constitute medical advice and should not
          be relied upon for healthcare or any other clinical purpose. This site{" "}
          <strong style={{ color: UI.text }}>does not create any doctor-patient relationship</strong>.
          It should not be used as a substitute for professional diagnosis and treatment.
        </P>
        <P>
          Always seek the advice of your physician, neurologist, or other qualified
          healthcare professional with any questions you have regarding a medical condition.
          Never disregard professional medical advice or delay seeking it because of
          something you read or used on this site.
        </P>
      </Section>

      <Section title="No Responsibility for Misuse">
        <P>
          NeuroAtlas expressly{" "}
          <strong style={{ color: UI.text }}>
            accepts no responsibility for any misuse of the information, tools, or content
          </strong>{" "}
          on this site. Misuse includes, but is not limited to:
        </P>
        <Ul>
          <Li>Using the site to self-diagnose or self-treat any medical condition</Li>
          <Li>Using clinical scale demonstrations as substitutes for professional clinical assessment</Li>
          <Li>Presenting information from this site as validated clinical evidence to patients or other healthcare professionals</Li>
          <Li>Using anatomical illustrations as clinical reference images for diagnostic or procedural purposes</Li>
          <Li>Relying on disease visualisations to assess the progression or severity of any individual's condition</Li>
          <Li>Using cognitive game scores as formal neuropsychological assessments</Li>
        </Ul>
      </Section>

      <Section title="Accuracy, Currency, Completeness & Reliability">
        <P>
          While every reasonable effort is made to ensure the educational accuracy of
          content on NeuroAtlas, we{" "}
          <strong style={{ color: UI.text }}>
            cannot guarantee the accuracy, currency, completeness, or reliability
          </strong>{" "}
          of any information on this site.
        </P>
        <P>
          Neuroscience is a rapidly evolving field. Information that was accurate when
          published may become outdated. Content may contain errors, omissions, or
          simplifications made for educational accessibility. NeuroAtlas makes no
          warranty or representation as to the accuracy, currency, completeness,
          reliability, or usefulness of any information provided.
        </P>
        <P>
          Users requiring verified clinical reference information should consult
          peer-reviewed literature, current specialty guidelines, and qualified
          healthcare professionals.
        </P>
      </Section>

      <Section title="Clinical Scale Demonstrations">
        <P>
          Clinical scale demonstrations on this site (including NIHSS, GCS, depression
          screening, and others) are{" "}
          <strong style={{ color: UI.text }}>
            educational demonstrations of scoring methodology only
          </strong>. They are:
        </P>
        <Ul>
          <Li>Not validated clinical instruments</Li>
          <Li>Not a substitute for qualified clinical evaluation</Li>
          <Li>Not designed for use in individual patient assessment</Li>
          <Li>Not a replacement for consultation with clinical colleagues or specialist review</Li>
        </Ul>
        <P>
          Score outputs and clinical action suggestions shown (e.g. treatment
          recommendations) are illustrative only. Medical practitioners must make their
          own independent assessment before suggesting a diagnosis or recommending a
          course of treatment.
        </P>
      </Section>

      <Section title="Third-Party Content & Links">
        <P>
          NeuroAtlas may reference or link to third-party resources, including the
          Z-Anatomy project, Creative Commons, and external references. NeuroAtlas
          disclaims any control over, relationship with, or endorsement of any such
          external sites or resources, and shall not be liable for any damages or
          injuries arising from the content of or access to such third-party resources.
        </P>
      </Section>

      <Section title="Contact">
        <P>
          For questions about these acknowledgements or the content of this site, contact:{" "}
          {CONTACT_EMAIL}
        </P>
        <P style={{ color: UI.textSub, fontSize: 11 }}>Last updated: June 2026</P>
      </Section>
    </>
  );
}

// Terms of Use

function TermsContent() {
  return (
    <>
      <Section title="1. Agreement to Terms">
        <P>
          By accessing or using NeuroAtlas ("the Site"), you agree to be bound by these
          Terms of Use. If you do not agree, do not use this site.
        </P>
      </Section>

      <Section title="2. Who We Are">
        <P>
          NeuroAtlas is an independent educational project developed by Hussain
          Al-Moathen, medical student and software developer. It is not affiliated with
          any hospital, medical institution, pharmaceutical company, or healthcare
          provider.
        </P>
      </Section>

      <Section title="3. Age Requirement">
        <P>
          This site is intended for users aged 13 and older. Users under 13 must have a
          parent or guardian's permission and supervision. By confirming your age at the
          entry screen, you represent that you are 13 or older, or that a parent or
          guardian has authorised your use.
        </P>
      </Section>

      <Section title="4. Educational Purpose — Not a Medical Device">
        <P>
          NeuroAtlas is an interactive educational resource only. All content —
          including neuroanatomy descriptions, disease visualisations, neural pathway
          diagrams, 3D anatomical illustrations, clinical scale demonstrations, and
          cognitive game results — is provided{" "}
          <strong style={{ color: UI.text }}>
            for educational and informational purposes only
          </strong>
          . It is not to be used or relied on for any diagnostic or treatment purposes.
        </P>
        <P>This site:</P>
        <Ul>
          <Li>Is NOT a medical device under EU MDR 2017/745, UK MDR 2002, or FDA SaMD classifications</Li>
          <Li>Is NOT validated for clinical diagnosis, prognosis, monitoring, or therapeutic decision-making</Li>
          <Li>Does NOT constitute medical advice, diagnosis, or treatment</Li>
          <Li>Does NOT create any doctor-patient relationship</Li>
          <Li>Is NOT intended to be used in the care of individual patients</Li>
          <Li>Should NOT be relied upon to make or influence any medical or clinical decision</Li>
          <Li>Should NOT be used for self-diagnosis or self-treatment</Li>
          <Li>Is NOT a replacement for consultation with clinical colleagues or specialist review</Li>
        </Ul>
        <P>
          Clinical scale demonstrations (e.g. NIHSS, GCS, depression screening tools)
          illustrate scoring methodology for educational purposes only. Score outputs and
          clinical action suggestions are NOT validated clinical assessments and are NOT
          a substitute for qualified clinical evaluation. Medical practitioners must make
          their own independent assessment before suggesting a diagnosis or recommending
          a course of treatment.
        </P>
        <P>
          Always seek the advice of a qualified physician or other healthcare professional
          for any medical questions. Never disregard professional medical advice because
          of something you read or used on this site.
        </P>
      </Section>

      <Section title="5. Intellectual Property">
        <P>
          The 3D brain model is sourced from Z-Anatomy (github.com/moueza/Z-Anatomy) and
          is licensed under Creative Commons Attribution-ShareAlike 4.0 International
          (CC BY-SA 4.0). Licence: creativecommons.org/licenses/by-sa/4.0
        </P>
        <P>
          All other content — application code, UI design, data files, original text, and
          3D anatomical illustrations (other than the Z-Anatomy model) — is © Hussain
          Al-Moathen, all rights reserved. You may not reproduce, distribute, exhibit, or
          use illustrations, visualisations, or screenshots separately from their
          educational context without written permission.
        </P>
      </Section>

      <Section title="6. No Warranty">
        <P>
          This site is provided "AS IS" and "AS AVAILABLE" without warranty of any kind,
          express or implied. NeuroAtlas makes no warranty or representation as to the{" "}
          <strong style={{ color: UI.text }}>
            accuracy, currency, completeness, or reliability
          </strong>{" "}
          of any information. Medical and neuroscientific information may become outdated.
          Content may contain simplifications made for educational accessibility.
        </P>
      </Section>

      <Section title="7. Limitation of Liability">
        <P>
          To the maximum extent permitted by applicable law, NeuroAtlas and its creator
          shall not be liable for any direct, indirect, incidental, or consequential
          damages — including any loss arising from reliance on inaccurate, incomplete, or
          outdated information — arising from your use of this site. Liability is limited
          to loss or damage that was reasonably foreseeable at the time of use.
        </P>
        <P>
          Nothing in these Terms limits liability for: death or personal injury caused by
          negligence; fraud or fraudulent misrepresentation; or any other liability that
          cannot be excluded or limited under applicable law. EU/UK users: your statutory
          consumer rights are not affected by these Terms.
        </P>
      </Section>

      <Section title="8. Acceptable Use">
        <P>You agree not to:</P>
        <Ul>
          <Li>Use this site for self-diagnosis, self-treatment, or any clinical decision-making</Li>
          <Li>Use this site as a primary clinical decision-support tool in a professional setting</Li>
          <Li>Present content from this site as validated clinical evidence to patients or colleagues</Li>
          <Li>Reproduce, redistribute, or commercialise illustrations, visualisations, or content without attribution and written permission</Li>
          <Li>Use illustrations or 3D renders separately from their educational context</Li>
          <Li>Attempt to decompile or reverse-engineer any portion of the application</Li>
          <Li>Use the site for any unlawful purpose or in violation of any applicable regulation</Li>
        </Ul>
      </Section>

      <Section title="9. Third-Party Links">
        <P>
          This site may link to external resources (e.g. Z-Anatomy, Creative Commons,
          referenced literature). NeuroAtlas disclaims any control over, relationship
          with, or endorsement of such external sites, and shall not be liable for any
          damages or injuries arising from the content of or access to any linked
          third-party resource.
        </P>
        <P>
          Any correspondence sent to the contact email address is not end-to-end
          encrypted. Do not send sensitive personal or medical information by email.
        </P>
      </Section>

      <Section title="10. Governing Law">
        <P>
          These Terms are governed by the laws of the Kingdom of Saudi Arabia. EU users
          retain the right to bring claims before courts in their country of residence
          under Regulation (EU) 1215/2012 (Brussels I Recast). UK users retain rights
          under applicable English law. Nothing in these Terms overrides mandatory
          consumer protection laws in your country.
        </P>
      </Section>

      <Section title="11. DSA Contact Point (EU)">
        <P>
          Pursuant to Article 11 of Regulation (EU) 2022/2065 (Digital Services Act), the
          single point of contact for EU regulatory authorities is:{" "}
          {CONTACT_EMAIL}
        </P>
      </Section>

      <Section title="12. Changes">
        <P>
          These Terms may be updated at any time. Continued use of the site after changes
          constitutes acceptance of the updated Terms.
        </P>
        <P style={{ color: UI.textSub, fontSize: 11 }}>Effective Date: June 2026</P>
      </Section>
    </>
  );
}

// Privacy & Cookies

function PrivacyContent() {
  return (
    <>
      <Section title="Overview">
        <P>
          NeuroAtlas is designed with privacy by default. We do not operate servers that
          collect user data, do not require account registration, and do not use
          third-party analytics or advertising trackers.
        </P>
      </Section>

      <Section title="Storage & Cookies">
        <P>
          NeuroAtlas does not use HTTP cookies. All storage is{" "}
          <strong style={{ color: UI.text }}>client-side localStorage only</strong> —
          data is stored in your browser and is never transmitted to any external server.
          Under the EU ePrivacy Directive (Article 5(3)) and Germany's TTDSG §25, all
          items below are strictly necessary for the service you have requested; no
          consent banner is legally required for strictly necessary storage.
        </P>
        <Ul>
          <Li><strong style={{ color: UI.text }}>na_disclaimer_v1</strong> — Remembers you accepted the disclaimer (strictly necessary)</Li>
          <Li><strong style={{ color: UI.text }}>na_age_v1</strong> — Age verification result: "verified" or "minor" (strictly necessary)</Li>
          <Li><strong style={{ color: UI.text }}>na_welcome_v1 / na_tutorial_v1</strong> — Onboarding completion flags (strictly necessary)</Li>
          <Li><strong style={{ color: UI.text }}>na_mobile_bypass</strong> — Your mobile-continue choice (strictly necessary)</Li>
          <Li><strong style={{ color: UI.text }}>na_theme</strong> — Background theme preference (strictly necessary for visual experience)</Li>
          <Li><strong style={{ color: UI.text }}>na_storage_consent_v1</strong> — Storage notice acknowledgement (strictly necessary)</Li>
          <Li><strong style={{ color: UI.text }}>neuroatlas-assessments</strong> — Game/scale scores and optionally your age, if entered voluntarily (strictly necessary for assessment features)</Li>
        </Ul>
        <P>
          You can delete all of this at any time by clearing your browser's site data
          for NeuroAtlas (Settings → Privacy → Clear browsing data → Cookies and site
          data).
        </P>
      </Section>

      <Section title="What We Do NOT Collect">
        <Ul>
          <Li>No name, email address, or contact information</Li>
          <Li>No IP address collected or stored by NeuroAtlas</Li>
          <Li>No usage analytics or behavioural tracking</Li>
          <Li>No HTTP cookies of any kind</Li>
          <Li>No advertising or marketing data</Li>
          <Li>No location data</Li>
        </Ul>
      </Section>

      <Section title="HIPAA (US)">
        <P>
          NeuroAtlas is not a healthcare provider, health plan, or healthcare
          clearinghouse. We are not a "covered entity" or "business associate" under
          HIPAA (Health Insurance Portability and Accountability Act). HIPAA does not
          apply to this site.
        </P>
      </Section>

      <Section title="Hosting Provider">
        <P>
          Our hosting provider may automatically collect server access logs that include
          IP addresses and browser user-agent strings. These logs are governed by the
          hosting provider's own privacy policy and are not accessible to NeuroAtlas. IP
          addresses processed by our hosting provider may constitute personal data under
          GDPR, UK GDPR, and Saudi PDPL.
        </P>
      </Section>

      <Section title="Children's Privacy (COPPA / GDPR Article 8)">
        <P>
          NeuroAtlas does not knowingly collect personal information from children under
          13 without verifiable parental consent, in compliance with COPPA (US). If you
          indicated during the age gate that you are under 13, the cognitive game tool
          will not ask for or store your age.
        </P>
        <P>
          For EU users: GDPR Article 8 sets the digital consent age at 16 (or lower as
          set by your member state). Since NeuroAtlas does not process personal data
          based on consent, Article 8 has limited direct application, but we take
          children's privacy seriously.
        </P>
      </Section>

      <Section title="UK Children's Code (Age Appropriate Design Code)">
        <P>
          NeuroAtlas is likely accessed by users under 18, including students. In
          accordance with the ICO's Age Appropriate Design Code, NeuroAtlas applies
          privacy-by-default standards, does not use nudge techniques to encourage
          disclosure of personal data, and serves educational content appropriate for
          younger audiences.
        </P>
      </Section>

      <Section title="Your Rights">
        <P>
          Since NeuroAtlas stores no personal data on servers, data subject rights
          (EU/UK GDPR, Saudi PDPL) are exercised through your browser:
        </P>
        <Ul>
          <Li>To access your data: open browser developer tools → Application → Local Storage</Li>
          <Li>To erase your data: clear site data for NeuroAtlas in your browser settings</Li>
        </Ul>
        <P>Contact {CONTACT_EMAIL} for any privacy concerns.</P>
      </Section>

      <Section title="Changes">
        <P>This policy may be updated. Material changes will be reflected in the Effective Date.</P>
        <P style={{ color: UI.textSub, fontSize: 11 }}>Effective Date: June 2026</P>
      </Section>
    </>
  );
}

// Accessibility Statement

function AccessibilityContent() {
  return (
    <>
      <Section title="Our Commitment">
        <P>
          NeuroAtlas is committed to making this educational tool as accessible as
          possible. We aim for conformance with Web Content Accessibility Guidelines
          (WCAG) 2.1, Level AA.
        </P>
      </Section>

      <Section title="Conformance Status">
        <P>
          NeuroAtlas is{" "}
          <strong style={{ color: UI.text }}>partially conformant</strong> with WCAG 2.1
          AA. Some parts of the content do not yet fully conform to the accessibility
          standard due to the inherent limitations of interactive 3D WebGL content.
        </P>
      </Section>

      <Section title="Known Limitations">
        <P>
          <strong style={{ color: UI.text }}>3D brain canvas:</strong> The WebGL canvas
          is not keyboard-navigable for region selection and is not fully accessible to
          screen readers. Alternative: use the Info Panel (left side) to read all region
          descriptions and navigate by text.
        </P>
        <P>
          <strong style={{ color: UI.text }}>Colour coding:</strong> Disease and pathway
          overlays use colour as a primary visual indicator. Alternative: disease and
          pathway names are shown as text labels in the right-side panels.
        </P>
        <P>
          <strong style={{ color: UI.text }}>3D navigation:</strong> Rotation and zoom
          require mouse or touch input; no keyboard fallback exists for 3D navigation.
          Press R to reset the camera. All anatomical information is accessible through
          text panels.
        </P>
      </Section>

      <Section title="What We Have Done">
        <Ul>
          <Li>All panel UI (InfoPanel, PathwayPanel, DiseaseDropdown) is keyboard-focusable</Li>
          <Li>All icon-only buttons carry aria-label attributes</Li>
          <Li>The 3D canvas has an accessible description via aria-label</Li>
          <Li>Accessible checkbox technique (CSS clip) used on the disclaimer gate</Li>
          <Li>Focus management applied to modal overlays</Li>
          <Li>Text contrast in UI panels targets WCAG 1.4.3 AA (4.5:1 minimum for standard text)</Li>
        </Ul>
      </Section>

      <Section title="EU European Accessibility Act (EAA)">
        <P>
          The European Accessibility Act (Directive 2019/882), which applies to
          private-sector digital services provided to EU consumers, required conformance
          by June 28, 2025. NeuroAtlas acknowledges this obligation. Known gaps are
          documented above and we are working toward fuller conformance.
        </P>
      </Section>

      <Section title="US ADA Title III">
        <P>
          NeuroAtlas aims to meet ADA Title III requirements for places of public
          accommodation. We provide text-based alternatives for all 3D canvas content
          through the Info Panel, ensuring equivalent access to all anatomical and
          disease information.
        </P>
      </Section>

      <Section title="Feedback">
        <P>
          We welcome accessibility feedback. If you experience barriers not listed here
          or need content in an alternative format, contact us at{" "}
          {CONTACT_EMAIL}. We aim to respond within 14 days.
        </P>
        <P style={{ color: UI.textSub, fontSize: 11 }}>Statement date: June 2026</P>
      </Section>
    </>
  );
}

// Modal shell

export function LegalModal() {
  const { isOpen, tab, closeLegal, openLegal } = useLegalStore();
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Legal information"
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(6,9,14,0.97)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
      }}
    >
      <div style={{
        maxWidth: 700, width: "100%",
        maxHeight: "90vh",
        display: "flex", flexDirection: "column",
        background: "rgba(255,255,255,0.03)",
        border: `1px solid ${UI.panelBorder}`,
        borderRadius: 12,
        overflow: "hidden",
        fontFamily: "system-ui, sans-serif",
      }}>
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 24px",
          borderBottom: `1px solid ${UI.tileBorder}`,
          flexShrink: 0,
        }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: UI.text }}>
            Neuro<span style={{ color: UI.accent }}>Atlas</span>
            <span style={{ fontWeight: 400, color: UI.textSub, marginLeft: 8 }}>Legal & Acknowledgements</span>
          </span>
          <button
            onClick={closeLegal}
            aria-label="Close legal information"
            style={{ background: "none", border: "none", color: UI.textSub, fontSize: 20, cursor: "pointer", lineHeight: 1, padding: "2px 4px" }}
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", gap: 0,
          borderBottom: `1px solid ${UI.tileBorder}`,
          flexShrink: 0, overflowX: "auto",
        }}>
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => openLegal(t.id)}
                style={{
                  flex: 1, padding: "10px 8px",
                  background: active ? "rgba(95,168,211,0.07)" : "none",
                  border: "none",
                  borderBottom: `2px solid ${active ? UI.accent : "transparent"}`,
                  color: active ? UI.text : UI.textSub,
                  fontSize: 10, fontWeight: 700,
                  letterSpacing: "0.05em", textTransform: "uppercase",
                  cursor: "pointer", transition: "color 0.15s, border-color 0.15s",
                  whiteSpace: "nowrap",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div style={{
          overflowY: "auto", padding: "24px 28px",
          scrollbarWidth: "thin",
          scrollbarColor: `${UI.panelBorder} transparent`,
        }}>
          {tab === "acknowledgements" && <AcknowledgementsContent />}
          {tab === "terms"            && <TermsContent />}
          {tab === "privacy"          && <PrivacyContent />}
          {tab === "accessibility"    && <AccessibilityContent />}
        </div>
      </div>
    </div>
  );
}
