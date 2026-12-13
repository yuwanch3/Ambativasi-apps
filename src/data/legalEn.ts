/**
 * English version of the legal documents in legal.ts.
 * Placeholders [TANGGAL] and [TARGET] are intentionally kept unchanged until
 * the owner provides final values (see QUESTIONS.md).
 */

import { APP_EMAIL, APP_NAME, type BagianHukum } from "./legal";

export const PRIVASI_EN: BagianHukum[] = [
  {
    title: "1. Introduction",
    body: `This Privacy Policy explains how ${APP_NAME} ("we", "the app") collects, uses, stores, and protects the personal information you provide while using the app. By downloading, installing, and using this app, you agree to the practices described in this policy.`,
  },
  {
    title: "2. Information We Collect",
    body: `We collect the following information: (a) Account information: the username and email address you register; (b) Usage data: practice scores, answer history, and learning progress; (c) Device data: basic device information such as the operating system and app version for technical purposes. We do not automatically collect biometric data, location, or contacts.`,
  },
  {
    title: "3. How We Use Information",
    body: `The information we collect is used to: (a) create and manage your account; (b) sync learning progress and scores across devices; (c) generate relevant practice questions; (d) provide customer support; and (e) improve and develop app features. We do not sell or rent your personal information to any party.`,
  },
  {
    title: "4. Data Storage and Security",
    body: `Your personal data is stored on servers protected by reasonable technical security measures, including encryption during data transmission. Access to data is limited to operational and technical needs. Although we work to protect data well, no method of data transmission or storage is completely secure, so we cannot guarantee absolute security.`,
  },
  {
    title: "5. Verification Codes and Account Security",
    body: `To keep your account secure, when you change your email address the app sends a one-time verification code to your registered email. This code is temporary and expires automatically after a certain time. We encourage you not to share verification codes or passwords with anyone.`,
  },
  {
    title: "6. Sharing Data with Third Parties",
    body: `We only share data with third parties when needed to run the app's core services, for example server services and the email provider used to send verification codes. Those third parties process data only according to our instructions and are bound by confidentiality obligations. We do not allow third parties to use your data for other purposes.`,
  },
  {
    title: "7. AI Services and Practice Data",
    body: `Some practice questions are generated automatically using artificial intelligence (AI) services. The input used to generate questions is the material of the chapter you pick, not your personal data. We work to keep generated questions appropriate and relevant, but AI answers and output are not used to identify users.`,
  },
  {
    title: "8. User Rights",
    body: `You have the right to: (a) access the account information we store; (b) update or change your email and password; (c) request deletion of your account and related data; (d) refuse unnecessary data collection. To exercise these rights, contact us through the email listed at the end of this policy.`,
  },
  {
    title: "9. Children's Privacy",
    body: `This app is intended for general users. We do not knowingly collect personal information from children below the required age without the consent of a parent or guardian. If you become aware that a child has given us personal data, please contact us so the data can be deleted.`,
  },
  {
    title: "10. Changes to This Privacy Policy",
    body: `We may update this Privacy Policy from time to time. Any change will be shown on this page with the latest update date. Using the app after a policy change is considered agreement to the updated policy.`,
  },
  {
    title: "11. Contact Us",
    body: `If you have questions, complaints, or requests about this Privacy Policy, contact us by email: ${APP_EMAIL}. We will review and respond to every request as soon as possible.`,
  },
];

export const SYARAT_EN: BagianHukum[] = [
  {
    title: "1. Acceptance of Terms",
    body: `By downloading, installing, or using the ${APP_NAME} app, you are considered to have read, understood, and agreed to all of these Terms & Conditions. If you do not agree with part or all of these terms, please do not use this app.`,
  },
  {
    title: "2. Service Description",
    body: `${APP_NAME} is a learning app that provides study material, practice questions, exams, a tilawah feature, and a study assistant. The service is available on mobile devices and may be updated from time to time without prior notice.`,
  },
  {
    title: "3. User Accounts",
    body: `You are responsible for keeping your password confidential and your account secure. You agree to provide true and accurate information when registering. We may deactivate accounts proven to use false data or to commit violations.`,
  },
  {
    title: "4. Permitted Use",
    body: `This app may only be used for personal, non-commercial learning purposes. You are not allowed to: (a) modify, copy, or distribute app content without permission; (b) use the app for illegal activity; (c) attempt to damage, hack, or disrupt the app's systems and services.`,
  },
  {
    title: "5. Material Content and Intellectual Property",
    body: `All material, text, logos, and content in the app are protected by intellectual property rights. You may not use that content for commercial purposes without written permission from the app owner.`,
  },
  {
    title: "6. AI Services and Material Completeness",
    body: `Some practice questions are generated by artificial intelligence. Although we work to present accurate material, we do not absolutely guarantee the correctness, completeness, or suitability of the material. Use of the material and practice results is entirely the user's responsibility.`,
  },
  {
    title: "7. Limitation of Liability",
    body: `The app is provided "as is". To the extent permitted by law, we are not liable for direct or indirect losses arising from the use of or inability to use this app, including loss of learning data.`,
  },
  {
    title: "8. Account Security and Verification Codes",
    body: `You agree not to share verification codes, passwords, or other account security information with others. We are not liable for losses arising from your negligence in keeping account information confidential.`,
  },
  {
    title: "9. Updates and Service Termination",
    body: `We may stop, limit, or change part or all of the service at any time. We may also deactivate accounts that violate these terms. Users may stop using the app and delete their account at any time.`,
  },
  {
    title: "10. Changes to Terms & Conditions",
    body: `These Terms & Conditions may be updated at any time. Changes take effect after they are shown on this page. By continuing to use the app after a change, you are considered to agree to the updated terms.`,
  },
  {
    title: "11. Governing Law and Contact",
    body: `These terms are governed by and interpreted under the laws in force in the Republic of Indonesia. If you have questions about these Terms & Conditions, contact us by email: ${APP_EMAIL}.`,
  },
];
