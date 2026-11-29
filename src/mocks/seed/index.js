import { kec } from '../../lib/format';
import { BASE_AS_OF } from '../../engine/sim';

// Demo role accounts: they only exist so each role can sign in.
export const ACCOUNTS = [
  { role: 'inv', name: 'Sara Ali', email: 'sara.ali@examplebank.com', bank: 'Habib Metro Bank' },
  { role: 'rev', name: 'Nadia Hussain', email: 'nadia.h@examplebank.com', bank: 'Habib Metro Bank' },
  { role: 'cm', name: 'Ahmed Khan', email: 'ahmed.khan@examplebank.com', bank: 'Meezan Digital' },
  { role: 'ba', name: 'Bilal Qureshi', email: 'bilal@examplebank.com', bank: 'Alfalah Treasury' },
  { role: 'aud', name: 'Imran Sheikh', email: 'imran.s@examplebank.com', bank: 'Askari Compliance' },
  { role: 'pa', name: 'Hina Raza', email: 'hina@chainintel.io', bank: 'Chain Intel Platform' },
  { role: 'sa', name: 'Omar Farooq', email: 'omar@chainintel.io', bank: 'Chain Intel Platform' },
];
export const ROLE_NAMES = { inv: 'Investigator', rev: 'Reviewer', cm: 'Compliance Manager', ba: 'Bank Admin', aud: 'Auditor', pa: 'Platform Admin', sa: 'Super Admin' };
export const PERM_ROLES = ['inv', 'rev', 'cm', 'ba', 'aud'];
export const PERMS = [['view_wallets', 'View wallets'], ['run_trace', 'Run trace'], ['create_case', 'Create case'], ['verify_evidence', 'Verify evidence'], ['approve_review', 'Approve review'], ['manage_users', 'Manage users'], ['view_audit', 'View audit logs'], ['export_reports', 'Export reports']];
const M = { view_wallets: [1, 1, 1, 1, 1], run_trace: [1, 1, 1, 1, 0], create_case: [1, 0, 1, 1, 0], verify_evidence: [0, 1, 1, 0, 0], approve_review: [0, 1, 1, 0, 0], manage_users: [0, 0, 0, 1, 0], view_audit: [0, 0, 1, 1, 1], export_reports: [1, 1, 1, 1, 1] };
const perms = {}; for (const [k] of PERMS) perms[k] = Object.fromEntries(PERM_ROLES.map((r, i) => [r, !!M[k][i]]));

export function chainLog(list, e) {
  const prev = list.length ? list[list.length - 1].hash : 'GENESIS';
  const body = { ...e, prev };
  return { ...body, hash: kec(prev + JSON.stringify([e.at, e.actor, e.action, e.object])) };
}

const DEMO_TENANTS = [
  { id: 'TEN-0001', name: 'Habib Metro Bank', plan: 'Enterprise', users: 84, wallets: 1420, status: 'Active' },
  { id: 'TEN-0002', name: 'Meezan Digital', plan: 'Enterprise', users: 62, wallets: 980, status: 'Active' },
  { id: 'TEN-0003', name: 'Alfalah Treasury', plan: 'Professional', users: 41, wallets: 615, status: 'Active' },
  { id: 'TEN-0004', name: 'Askari Compliance', plan: 'Professional', users: 29, wallets: 340, status: 'Suspended' },
  { id: 'TEN-0005', name: 'Faysal Crypto Desk', plan: 'Evaluation', users: 12, wallets: 95, status: 'Active' },
];

const DEMO_PROVIDERS = [
  { id: 'PRV-1', name: 'Etherscan', purpose: 'On-chain transactions & ABI', used: 64, lat: 142, calls: 48200, err: 0.2, status: 'Healthy', on: true },
  { id: 'PRV-2', name: 'Ethereum RPC', purpose: 'Node state & block traces', used: 51, lat: 88, calls: 61400, err: 0.1, status: 'Healthy', on: true },
  { id: 'PRV-3', name: 'Blockscout', purpose: 'Token & contract metadata', used: 38, lat: 195, calls: 22900, err: 0.4, status: 'Healthy', on: true },
  { id: 'PRV-4', name: 'Forta labels', purpose: 'Threat & exploit intelligence', used: 79, lat: 340, calls: 15800, err: 1.8, status: 'Degraded', on: true },
];

const DEMO_COMPLAINTS = [
  {
    id: 'CMP-1042',
    by: 'Bilal Qureshi',
    caseId: '',
    thread: [],
    subject: 'Etherscan data not loading for one wallet',
    problem: 'Data provider error',
    where: 'Wallet Monitoring',
    details: 'Wallet 0x7a3f...9821 transactions fail to refresh since this morning.',
    shot: '',
    priority: 'High',
    status: 'Open',
    handledBy: '',
    raisedAt: '2026-11-29T05:05:00Z',
    updated: '2026-11-29T05:05:00Z',
    reply: '',
  },
  {
    id: 'CMP-1041',
    by: 'Bilal Qureshi',
    caseId: '',
    thread: [{ by: 'Hina Raza', role: 'pa', at: '2026-11-28T14:20:00Z', text: 'Checking your tenant seat quota now.' }],
    subject: 'Cannot invite more users',
    problem: 'Account or access',
    where: 'Users & Roles',
    details: 'Invite button shows seat limit reached even though 2 seats were freed.',
    shot: '',
    priority: 'Medium',
    status: 'In progress',
    handledBy: 'Hina Raza',
    raisedAt: '2026-11-28T11:10:00Z',
    updated: '2026-11-28T14:20:00Z',
    reply: 'Checking your tenant seat quota now.',
  },
  {
    id: 'CMP-1039',
    by: 'Bilal Qureshi',
    caseId: '',
    thread: [],
    subject: 'Invite link expired before sign-up',
    problem: 'Account or access',
    where: 'Users & Roles',
    details: 'New investigator received an expired onboarding link.',
    shot: '',
    priority: 'Medium',
    status: 'Open',
    handledBy: 'Hina Raza',
    raisedAt: '2026-11-26T09:30:00Z',
    updated: '2026-11-26T10:15:00Z',
    reply: '',
  },
  {
    id: 'CMP-1035',
    by: 'Bilal Qureshi',
    caseId: '',
    thread: [{ by: 'Hina Raza', role: 'pa', at: '2026-11-24T16:40:00Z', text: 'Resolved in v3.2 release. Graph export is now included in PDFs.' }],
    subject: 'Report PDF missing case graph',
    problem: 'Bug or UI issue',
    where: 'Reports',
    details: 'Exported PDF report did not include the investigation relationship graph.',
    shot: '',
    priority: 'Low',
    status: 'Resolved',
    handledBy: 'Hina Raza',
    raisedAt: '2026-11-24T08:00:00Z',
    updated: '2026-11-24T16:40:00Z',
    reply: 'Resolved in v3.2 release. Graph export is now included in PDFs.',
  },
];

// Empty workspace: no cases, wallets, alerts or reports are pre-filled; demo tenants, providers & complaints are seeded for platform views.
export function seed() {
  return {
    v: 3, session: { authed: false, mfa: false, role: 'inv', name: 'Sara Ali' },
    ctx: { wallet: '', tx: '', caseId: '', watchlist: '', alert: '', report: '', evidence: '', trace: null },
    recent: [],
    cfg: { thr: [25, 50, 75], version: 3 }, perms,
    settings: { orgName: 'My organisation', tz: 'UTC+05:00', mfaRequired: true, timeout: 30, branding: true, ipAllow: false, sso: false, lockFails: true, pwPolicy: 'Strong', critThr: 75, requireReview: true, reviewSla: 48, autoAssign: false, retention: '7 years', maintenance: false, selfReg: false, errAlert: 2, queueAlert: 500, oncall: true, traceHops: 3, traceNodes: 100, traceEdges: 250, tracePeriod: 30 },
    prefs: { lang: 'English', tz: 'UTC+05:00 Karachi', email: true, mfa: true },
    cases: [], evidence: [], findings: [], complaints: DEMO_COMPLAINTS, tasks: [], notes: [], comms: [], reviews: [], audit: [],
    watchlists: [], alerts: [], reports: [], notifications: [], jobs: [], providers: DEMO_PROVIDERS, tenants: DEMO_TENANTS, teams: [],
    users: ACCOUNTS.map((a, i) => ({ id: 'U' + (i + 1), name: a.name, email: a.email, role: a.role, bank: a.bank, team: '', status: 'Active', last: null })),
    counters: { cmp: 1043, case: 0, evd: 0, fnd: 0, tsk: 0, rpt: 0, wl: 0, alr: 0, usr: ACCOUNTS.length },
    wizard: { title: '', type: 'Transaction monitoring', desc: '', source: 'Manual', ref: '', subjects: [], priority: 'Medium', due: '', assignee: '', team: '', evidence: [] },
    monitor: { clock: BASE_AS_OF, runs: [], snapshots: {} },
  };
}
