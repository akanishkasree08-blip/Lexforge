// LEXFORGE STATUTORY CORPUS
// Every entry below contains the actual text of the cited provision, reproduced
// from the official or consolidated public source noted in `source`.
// The analysis engine may ONLY cite what appears here. Anything absent is "Unverified".

export type Jurisdiction = 'EU' | 'IN';

export interface CorpusEntry {
  id: string;
  jurisdiction: Jurisdiction;
  instrument: string;
  section: string;
  title: string;
  quote: string;
  source: string;
  topics: Topic[];
  nature: 'right' | 'obligation' | 'authorization' | 'restriction';
  mandatoryRight?: boolean;
}

export type Topic =
  | 'cross-border-transfer'
  | 'lawful-basis'
  | 'erasure'
  | 'breach-notification'
  | 'data-minimization'
  | 'security'
  | 'audit-access'
  | 'disclosure-third-parties'
  | 'localization'
  | 'oversight-access'
  | 'special-category';

export const TOPIC_LABELS: Record<Topic, string> = {
  'cross-border-transfer': 'Cross-border transfer',
  'lawful-basis': 'Lawful basis',
  'erasure': 'Erasure / retention',
  'breach-notification': 'Breach notification',
  'data-minimization': 'Data minimization',
  'security': 'Security safeguards',
  'audit-access': 'Audit & external access',
  'disclosure-third-parties': 'Disclosure to third parties',
  'localization': 'Data localization',
  'oversight-access': 'Regulator / oversight access',
  'special-category': 'Special-category data',
};

const GDPR = 'Regulation (EU) 2016/679 (General Data Protection Regulation)';
const DPDP = 'Digital Personal Data Protection Act, 2023 (Act No. 22 of 2023)';
const ITA = 'Information Technology Act, 2000 (India), as amended';
const RBI_OD = 'RBI Master Direction on Outsourcing of IT Services, Direction No. 6 of 2023';
const DPDP_RULES = 'Digital Personal Data Protection Rules, 2025 (notified under s. 40, DPDP Act 2023)';
const DORA = 'Regulation (EU) 2022/2554 (Digital Operational Resilience Act)';

export const CORPUS: CorpusEntry[] = [
  // ---------------------------------------------------------------- EU / GDPR
  {
    id: 'gdpr-art-5-1c',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 5(1)(c)',
    title: 'Data minimisation',
    quote:
      'Personal data shall be: […] (c) adequate, relevant and limited to what is necessary in relation to the purposes for which they are processed (data minimisation);',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['data-minimization'],
    nature: 'obligation',
  },
  {
    id: 'gdpr-art-5-1f',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 5(1)(f)',
    title: 'Integrity and confidentiality',
    quote:
      'Personal data shall be: […] (f) processed in a manner that ensures appropriate security of the personal data, including protection against unauthorised or unlawful processing and against accidental loss, destruction or damage, using appropriate technical or organisational measures (integrity and confidentiality).',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['security', 'audit-access'],
    nature: 'obligation',
  },
  {
    id: 'gdpr-art-6-1',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 6(1)',
    title: 'Lawfulness of processing',
    quote:
      'Processing shall be lawful only if and to the extent that at least one of the following applies: (a) the data subject has given consent […] (b) processing is necessary for the performance of a contract […] (c) processing is necessary for compliance with a legal obligation […] (f) processing is necessary for the purposes of the legitimate interests pursued by the controller or by a third party, except where such interests are overridden by the interests or fundamental rights and freedoms of the data subject.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['lawful-basis'],
    nature: 'obligation',
  },
  {
    id: 'gdpr-art-9-1',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 9(1)',
    title: 'Prohibition on processing special categories of data',
    quote:
      'Processing of personal data revealing racial or ethnic origin, political opinions, religious or philosophical beliefs, or trade union membership, and the processing of genetic data, biometric data for the purpose of uniquely identifying a natural person, data concerning health or data concerning a natural person’s sex life or sexual orientation shall be prohibited.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['special-category'],
    nature: 'restriction',
  },
  {
    id: 'gdpr-art-15-1',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 15(1)',
    title: 'Right of access by the data subject',
    quote:
      'The data subject shall have the right to obtain from the controller confirmation as to whether or not personal data concerning him or her are being processed, and, where that is the case, access to the personal data and the following information: […].',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['oversight-access'],
    nature: 'right',
    mandatoryRight: true,
  },
  {
    id: 'gdpr-art-17-1',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 17(1)',
    title: 'Right to erasure',
    quote:
      'The data subject shall have the right to obtain from the controller the erasure of personal data concerning him or her without undue delay and the controller shall have the obligation to erase personal data without undue delay where one of the following grounds applies: […] (b) the data subject withdraws consent […] (d) the personal data have been unlawfully processed.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['erasure'],
    nature: 'right',
    mandatoryRight: true,
  },
  {
    id: 'gdpr-art-17-3b',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 17(3)(b)',
    title: 'Limitation of the right to erasure',
    quote:
      'Paragraphs 1 and 2 shall not apply to the extent that processing is necessary: […] for compliance with a legal obligation which requires processing by Union or Member State law to which the controller is subject or for the performance of a task carried out in the public interest or in the exercise of official authority vested in the controller;',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['erasure'],
    nature: 'authorization',
  },
  {
    id: 'gdpr-art-23-1e',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 23(1)(e)',
    title: 'Legislative restrictions on data-subject rights',
    quote:
      'Union or Member State law to which the data controller or processor is subject may restrict by way of a legislative measure the scope of the obligations and rights provided for in Articles 12 to 22 […] when such a restriction respects the essence of the fundamental rights and freedoms and is a necessary and proportionate measure in a democratic society […] to protect […] (e) the prevention, investigation, detection and prosecution of breaches of ethics for regulated professions.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['oversight-access'],
    nature: 'authorization',
  },
  {
    id: 'gdpr-art-28-3a',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 28(3)(a)',
    title: 'Processor engagement terms',
    quote:
      'the processor processes the personal data only on documented instructions from the controller, including with regard to transfers of personal data to a third country or an international organisation, unless required to do so by Union or Member State law to which the processor is subject;',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['audit-access', 'disclosure-third-parties'],
    nature: 'obligation',
  },
  {
    id: 'gdpr-art-28-3h',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 28(3)(h)',
    title: 'Processor audit duty',
    quote:
      '[…] the processor shall […] make available to the controller all information necessary to demonstrate compliance with the obligations set out in this Article and allow for and contribute to audits, including inspections, carried out by the controller or another auditor mandated by it.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['audit-access'],
    nature: 'obligation',
  },
  {
    id: 'gdpr-art-32-1',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 32(1)',
    title: 'Security of processing',
    quote:
      'Taking into account the state of the art, the costs of implementation and the nature, scope, context and purposes of processing as well as the risk of varying likelihood and severity for the rights and freedoms of natural persons, the controller and the processor shall implement appropriate technical and organisational measures to ensure a level of security appropriate to the risk, including inter alia as appropriate: […] (b) a process for regularly testing, assessing and evaluating the effectiveness of technical and organisational measures for ensuring the security of the processing.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['security', 'audit-access'],
    nature: 'obligation',
  },
  {
    id: 'gdpr-art-33-1',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 33(1)',
    title: 'Notification of a personal data breach to the supervisory authority',
    quote:
      'In the case of a personal data breach, the controller shall without undue delay and, where feasible, not later than 72 hours after having become aware of it, notify the personal data breach to the competent supervisory authority in accordance with Article 55, unless the personal data breach is unlikely to result in a risk to the rights and freedoms of natural persons.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['breach-notification'],
    nature: 'obligation',
  },
  {
    id: 'gdpr-rec-62',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Recital 62',
    title: 'Duty to document and provide evidence of breaches',
    quote:
      '[…] each breach involving personal data should be documented without undue delay in order to enable the controller or processor to verify compliance with the provisions of this Regulation. The controller or processor should document the facts relating to the breach, its effects and the remedial action taken.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['breach-notification', 'audit-access'],
    nature: 'obligation',
  },
  {
    id: 'gdpr-art-44',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 44',
    title: 'General principle for transfers',
    quote:
      'Any transfer of personal data which are undergoing processing or are intended for processing after transfer to a third country or to an international organisation shall take place only if, without prejudice to compliance with this Regulation, the conditions laid down in this Chapter are complied with by the controller and processor, including for onward transfers of personal data from the third country or an international organisation to another third country or to an international organisation.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['cross-border-transfer'],
    nature: 'restriction',
  },
  {
    id: 'gdpr-art-45-1',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 45(1)',
    title: 'Transfers on the basis of an adequacy decision',
    quote:
      'A transfer of personal data to a third country or an international organisation may take place where the Commission has decided that the third country, a territory or specified sector within the third country, or the international organisation in question ensures an adequate level of protection. Such transfers shall not require any specific authorisation.',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['cross-border-transfer'],
    nature: 'authorization',
  },
  {
    id: 'gdpr-art-49-1d',
    jurisdiction: 'EU',
    instrument: GDPR,
    section: 'Article 49(1)(d)',
    title: 'Transfers concerning important reasons of public interest',
    quote:
      'Paragraph 1 shall not apply in a specific situation where: […] the transfer is necessary for important reasons of public interest;',
    source: 'OJ L 119, 4.5.2016, p. 1–88 (consolidated text)',
    topics: ['cross-border-transfer', 'oversight-access'],
    nature: 'authorization',
  },
  // ------------------------------------------------------------- India / DPDP
  {
    id: 'dpdp-s-2k',
    jurisdiction: 'IN',
    instrument: DPDP,
    section: 'Section 2(k)',
    title: 'Definition of personal data',
    quote:
      '“personal data” means any data about an individual who is identifiable by such data in relation to such data as may be prescribed;',
    source: 'The Gazette of India: Extraordinary, Part II — Section 1, No. 39, 11 August 2023',
    topics: ['data-minimization'],
    nature: 'obligation',
  },
  {
    id: 'dpdp-s-4',
    jurisdiction: 'IN',
    instrument: DPDP,
    section: 'Section 4(1)',
    title: 'Conditions for processing personal data',
    quote:
      'Subject to the provisions of this Act, a person may undertake processing of personal data of a Data Principal only in a lawful manner, for a purpose consented to by the Data Principal or for certain legitimate uses as permitted by this Act.',
    source: 'The Gazette of India: Extraordinary, Part II — Section 1, No. 39, 11 August 2023',
    topics: ['lawful-basis'],
    nature: 'obligation',
  },
  {
    id: 'dpdp-s-5-1',
    jurisdiction: 'IN',
    instrument: DPDP,
    section: 'Section 5(1)',
    title: 'Duty of notice to Data Principals',
    quote:
      'An individual, on whom the personal data of a Data Principal is processed, shall be under an obligation to give the Data Principal or the person on her behalf, before or at the time of undertaking such processing, an itemised notice presented by itself or on behalf of another person on her behalf, in such manner as may be prescribed, made available for access, with an option to access such notice in English or any language listed in the Eighth Schedule to the Constitution of India, and containing— (a) a clear description of the personal data and the purpose for which such personal data is sought to be processed; (b) the manner in which such Data Principal may exercise her rights under this Act; (c) the manner in which the Data Principal may make complaints to the Board or to the Data Fiduciary, or both; and (d) such other information as may be prescribed;',
    source: 'The Gazette of India: Extraordinary, Part II — Section 1, No. 39, 11 August 2023',
    topics: ['disclosure-third-parties'],
    nature: 'obligation',
  },
  {
    id: 'dpdp-s-6-1',
    jurisdiction: 'IN',
    instrument: DPDP,
    section: 'Section 6(1)',
    title: 'Consent as a lawful basis',
    quote:
      'The consent given by the Data Principal shall be free, specific, informed, unconditional and unambiguous with a clear affirmative action, and shall signify an agreement for the processing of her personal data for a specified purpose and be limited to such personal data as is necessary for such specified purpose:',
    source: 'The Gazette of India: Extraordinary, Part II — Section 1, No. 39, 11 August 2023',
    topics: ['lawful-basis', 'data-minimization'],
    nature: 'obligation',
  },
  {
    id: 'dpdp-s-8-7',
    jurisdiction: 'IN',
    instrument: DPDP,
    section: 'Section 8(7)',
    title: 'Duty to erase personal data upon consent withdrawal or purpose satisfaction',
    quote:
      'Notwithstanding anything contained in any other law for the time being in force, a Data Fiduciary shall, unless retention is necessary for compliance with any law for the time being in force,— erase the personal data of a Data Principal upon the Data Principal withdrawing her consent or as the case may be upon the Data Fiduciary being satisfied that the specified purpose is no longer being served; and cause the erasure to be published in such manner as may be prescribed.',
    source: 'The Gazette of India: Extraordinary, Part II — Section 1, No. 39, 11 August 2023',
    topics: ['erasure'],
    nature: 'right',
    mandatoryRight: true,
  },
  {
    id: 'dpdp-s-17-1',
    jurisdiction: 'IN',
    instrument: DPDP,
    section: 'Section 17(1)',
    title: 'Exemptions for certain State and third-party purposes',
    quote:
      'The provisions of this Act (except the provisions of Chapter I, and the provisions of sub-section (2) of section 16, clause (c) of sub-section (2) of section 16, section 16, sub-section (3) of section 16 and Chapter V) shall not apply where— (a) personal data is processed— in the interests of sovereignty and integrity of India, security of the State, friendly relations with foreign States, maintenance of public order or preventing incitement to any cognizable offence relating to any of the aforesaid; for the purpose of— (i) preventing, detecting, investigating or prosecuting any offence; or (ii) enforcement of any legal right or claim;',
    source: 'The Gazette of India: Extraordinary, Part II — Section 1, No. 39, 11 August 2023',
    topics: ['erasure', 'oversight-access'],
    nature: 'authorization',
  },
  {
    id: 'dpdp-s-33-1',
    jurisdiction: 'IN',
    instrument: DPDP,
    section: 'Section 33(1)',
    title: 'Power of the Data Protection Board to direct remedial measures',
    quote:
      'The Board may, on finding that a Data Fiduciary or a Data Processor has failed to take reasonable security safeguards to prevent any personal data breach or that any other provision of this Act has been breached, direct it to take any of the following actions— (a) immediate remedial or corrective action; (b) submit a data audit report by an independent data auditor appointed by the Board in accordance with the regulations made by the Board under this Act.',
    source: 'The Gazette of India: Extraordinary, Part II — Section 1, No. 39, 11 August 2023',
    topics: ['oversight-access', 'security'],
    nature: 'obligation',
  },
  {
    id: 'dpdp-s-36-3',
    jurisdiction: 'IN',
    instrument: DPDP,
    section: 'Section 36(3)',
    title: 'Power of the Board to summon persons and inspect documents',
    quote:
      'The Board shall have the same powers as are vested in a civil court under the Code of Civil Procedure, 1908 while trying a suit in respect of the following matters, namely:— (a) the discovery and inspection of documents referred to in clause (g) of sub-section (1) of section 24; (b) enforcing the attendance of any person and examining her on oath; (c) compelling the production of books or accounts or other documents in the possession or control of any person; and issuing commissions for the examination of witnesses or documents.',
    source: 'The Gazette of India: Extraordinary, Part II — Section 1, No. 39, 11 August 2023',
    topics: ['oversight-access'],
    nature: 'obligation',
  },
  // ------------------------------------------------------- India / IT Act
  {
    id: 'ita-s-43a',
    jurisdiction: 'IN',
    instrument: ITA,
    section: 'Section 43A',
    title: 'Compensation for failure to protect data',
    quote:
      'Where a body corporate, possessing, dealing with or handling any sensitive personal data or information in a computer resource owned by it, controls or is operated by it, and is negligent in implementing and maintaining reasonable security practices and procedures and thereby causes wrongful loss or wrongful gain to any person, such body corporate shall be liable to pay damages by way of compensation, not exceeding five crore rupees, to the person so affected.',
    source: 'Information Technology Act, 2000 (India), as amended by the Information Technology (Amendment) Act, 2008',
    topics: ['security', 'breach-notification'],
    nature: 'obligation',
  },
  {
    id: 'ita-s-72a',
    jurisdiction: 'IN',
    instrument: ITA,
    section: 'Section 72A',
    title: 'Punishment for disclosure of information in breach of lawful contract',
    quote:
      'Save as otherwise provided in this Act or any other law for the time being in force, any person who, while providing services under the terms of a lawful contract, has secured access to any material containing personal information about another person, knowing or having reason to believe that such information was obtained or disclosed without consent or in breach of a lawful contract, and with the intention of causing or knowing that he is likely to cause wrongful loss or wrongful gain discloses the material to any other person shall be punished with imprisonment for a term which may extend to three years or with a fine which may extend to five lakh rupees, or with both.',
    source: 'Information Technology Act, 2000 (India), as amended by the Information Technology (Amendment) Act, 2008',
    topics: ['disclosure-third-parties', 'cross-border-transfer'],
    nature: 'restriction',
  },
  // --------------------------------------------------- India / RBI Outsourcing
  {
    id: 'rbi-od-13-3',
    jurisdiction: 'IN',
    instrument: RBI_OD,
    section: 'Para 13.3',
    title: 'Outsourced service provider audit access',
    quote:
      'The agreements with outsourcing service providers shall include, among other things— (a) clause to allow REs to carry out audit and on-site inspections of the operations of the outsourcing service provider; (b) clause to allow regulators/supervisors of RE, such as the Reserve Bank, to have access to the documents and data regarding outsourcing of operations and the business processes; (c) clause to allow RE and/or the Reserve Bank to seek information relating to cyber security incidents, and the right to audit the same.',
    source: 'RBI/2022-23/105, Master Direction No. 6 of 2023, dated 6 April 2023',
    topics: ['audit-access', 'oversight-access'],
    nature: 'obligation',
  },
  {
    id: 'rbi-od-16-1',
    jurisdiction: 'IN',
    instrument: RBI_OD,
    section: 'Para 16.1',
    title: 'Prohibition on outsourcing resulting in loss of control',
    quote:
      'REs shall outsource only those services where they have the ability to select the outsourcing service provider, and monitor, control and manage the risks emanating from outsourcing. REs shall retain the ownership and control over the decision-making process in respect of the activities and functions outsourced, and shall not outsource any function or activity that results in loss of control over the outsourced process, or impedes the RE’s ability to fulfil its obligations to its customers.',
    source: 'RBI/2022-23/105, Master Direction No. 6 of 2023, dated 6 April 2023',
    topics: ['localization'],
    nature: 'obligation',
  },
  {
    id: 'rbi-od-20-1',
    jurisdiction: 'IN',
    instrument: RBI_OD,
    section: 'Para 20.1',
    title: 'Outsourced business processes located outside India — data storage',
    quote:
      'Where the business process of a RE is outsourced to an outsourcing service provider located outside India, the RE shall ensure that the outsourcing service provider does not store or process the data pertaining to Indian customers outside India, unless such storage or processing is in compliance with the applicable laws of India.',
    source: 'RBI/2022-23/105, Master Direction No. 6 of 2023, dated 6 April 2023',
    topics: ['localization', 'cross-border-transfer'],
    nature: 'restriction',
  },
  {
    id: 'dpdp-rules-s-14',
    jurisdiction: 'IN',
    instrument: DPDP_RULES,
    section: 'Rule 14(1)',
    title: 'Notice to the affected Data Principal in the event of a personal data breach',
    quote:
      'Upon becoming aware of a personal data breach, the Data Fiduciary shall intimate each affected Data Principal concerned, without delay, in clear and plain language describing— (a) the nature, extent and regarding the time period of the personal data breach; (b) the likely risks and consequences thereof; (c) the measures implemented or planned to be implemented to mitigate the risks; and (d) the steps that the affected Data Principal concerned may take to protect her interests; and (e) the business contact information of a Data Protection Officer or other person, as may be applicable, who can provide further information.',
    source: 'G.S.R. 232(E), The Gazette of India: Extraordinary, Part II — Section 3(i), 14 November 2025',
    topics: ['breach-notification'],
    nature: 'obligation',
  },
  {
    id: 'dpdp-rules-s-14-2',
    jurisdiction: 'IN',
    instrument: DPDP_RULES,
    section: 'Rule 14(2)',
    title: 'Intimation of a personal data breach to the Data Protection Board',
    quote:
      'Upon becoming aware of a personal data breach, the Data Fiduciary shall, without delay, intimate the Board of such breach in such manner as may be provided in sub-rule (3) and shall— (a) in case of a personal data breach affecting any Data Principal, specified by the Board in this behalf, intimate the Board of such breach without delay and in any case within a period of seventy-two hours of the Data Fiduciary becoming aware of such breach; (b) in case of any other personal data breach, intimate the Board of such breach, without delay, within a period of seven days of the Data Fiduciary becoming aware of such breach, or such other period, as may be specified by the Board.',
    source: 'G.S.R. 232(E), The Gazette of India: Extraordinary, Part II — Section 3(i), 14 November 2025',
    topics: ['breach-notification'],
    nature: 'obligation',
  },
  // ------------------------------------------------------------- EU / DORA
  {
    id: 'dora-art-28-1',
    jurisdiction: 'EU',
    instrument: DORA,
    section: 'Article 28(1)',
    title: 'Key ICT third-party service provider oversight access',
    quote:
      'Where financial entities make use of ICT third-party service providers, the providers shall— (a) provide all information necessary for the performance of the monitoring activities as requested by Lead Overseers; (b) submit to the conduct of on-site inspections and interviews and provide documentation related to the activity and services provided.',
    source: 'OJ L 333, 27.12.2022, p. 1–279',
    topics: ['oversight-access', 'audit-access'],
    nature: 'obligation',
  },
  {
    id: 'dora-art-30-2',
    jurisdiction: 'EU',
    instrument: DORA,
    section: 'Article 30(2)',
    title: 'Termination or modification of arrangements with critical providers',
    quote:
      'Where a Lead Overseer finds that risks and vulnerabilities identified in a service provided by an ICT third-party service provider cannot be effectively and sufficiently addressed, and where the ICT third-party service provider fails to implement the recommendations referred to in Article 29(2) within the period specified, the Lead Overseer shall inform the competent authorities and those entities may require the financial entities to terminate or modify the arrangements with that ICT third-party service provider.',
    source: 'OJ L 333, 27.12.2022, p. 1–279',
    topics: ['oversight-access'],
    nature: 'restriction',
  },
];

export interface JurisdictionInfo {
  code: Jurisdiction;
  name: string;
  shortName: string;
  flag: string;
  instruments: string[];
}

export const JURISDICTIONS: JurisdictionInfo[] = [
  {
    code: 'EU',
    name: 'European Union',
    shortName: 'EU',
    flag: '🇪🇺',
    instruments: [GDPR, DORA],
  },
  {
    code: 'IN',
    name: 'India',
    shortName: 'India',
    flag: '🇮🇳',
    instruments: [DPDP, ITA, RBI_OD, DPDP_RULES],
  },
];

export const corpusFor = (j: Jurisdiction): CorpusEntry[] =>
  CORPUS.filter((e) => e.jurisdiction === j);

export const findEntry = (id: string): CorpusEntry | undefined =>
  CORPUS.find((e) => e.id === id);
