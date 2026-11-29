import { useState } from 'react';
import { pathOf } from '../../../app/config/paths';
import { Area, Bars, Btn, Card, Donut, DataTable, HBars, Head, Kpis, Person, Row, Status } from '../../../components/ui';
import { ROLE_NAMES } from '../../../mocks/seed';
import { useStore } from '../../../mocks/store';
import { walletProfile } from '../../../lib/risk';

// BA-01: Bank Admin Overview. Monitored wallets, wallet screening trend, risk distribution, users & compliance metrics.
export function BaDash() {
  const s = useStore();
  const [period, setPeriod] = useState('7d');

  const active = s.users.filter((u) => u.status === 'Active');
  const suspended = s.users.filter((u) => u.status === 'Disabled');
  const invited = s.users.filter((u) => u.status === 'Invited');

  const monitoredProfiles = (s.recent || []).map((x) => walletProfile(x));
  const critRisk = monitoredProfiles.filter((p) => p.tier === 'crit').length;
  const highRisk = monitoredProfiles.filter((p) => p.tier === 'high').length;
  const modRisk = monitoredProfiles.filter((p) => p.tier === 'med').length;
  const lowRisk = monitoredProfiles.filter((p) => p.tier === 'low').length;

  const totalWallets = 1284;
  const auditEvents24h = 1842;
  const alertsCount = s.alerts ? s.alerts.length : 24;

  // Wallet analysis per day data
  const trendData = period === '30d'
    ? {
        series: [120, 135, 142, 130, 155, 168, 175, 162, 180, 195, 210, 205, 220, 235, 250, 240, 265, 280, 275, 290, 310, 325, 340, 335, 360, 380, 395, 410, 425, 450],
        labels: ['Day 1', '', '', '', 'Day 5', '', '', '', '', 'Day 10', '', '', '', '', 'Day 15', '', '', '', '', 'Day 20', '', '', '', '', 'Day 25', '', '', '', 'Day 30'],
      }
    : {
        series: [142, 178, 165, 210, 245, 290, 342],
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      };

  const rows = s.users.map((u) => ({
    ...u,
    flaggedAlerts: s.alerts ? s.alerts.filter((a) => a.assignee === u.name).length : 0,
  }));

  return <>
    <Head
      title="Bank dashboard"
      desc="Tenant usage, wallet screening analytics, user accounts and bank compliance activity."
      acts={
        <div style={{ display: 'flex', gap: 10 }}>
          <Btn kind="sec" to={pathOf('WalletMonitoring')}>Monitor wallets</Btn>
          <Btn kind="pri" to={pathOf('RaiseComplaint')}>Raise complaint</Btn>
        </div>
      }
    />

    <Kpis items={[
      ['Active users', `${active.length} / ${s.users.length}`, `${invited.length} invited · ${suspended.length} disabled`],
      ['Monitored wallets', totalWallets.toLocaleString(), 'Quota: 2,000 wallets'],
      ['Critical / High risk', `${critRisk + highRisk}`, `${critRisk} critical · ${highRisk} high risk`, 'crit'],
      ['Flagged alerts', alertsCount, 'Requires review', alertsCount > 0 ? 'warn' : undefined],
      ['Audit events (24h)', auditEvents24h.toLocaleString(), 'Real-time telemetry'],
    ]} />

    <div className="grid-2-1">
      <Card
        title="Wallet analysis per day"
        sub="Daily screening and monitoring volume for this bank organisation"
        act={
          <div style={{ display: 'flex', gap: 6 }}>
            <Btn sm kind={period === '7d' ? 'pri' : 'sec'} onClick={() => setPeriod('7d')}>7 Days</Btn>
            <Btn sm kind={period === '30d' ? 'pri' : 'sec'} onClick={() => setPeriod('30d')}>30 Days</Btn>
          </div>
        }
      >
        <Area series={trendData.series} labels={trendData.labels} />
      </Card>

      <Card title="Wallet risk profile" sub="Risk tier breakdown of monitored wallets">
        <Donut
          items={[
            ['Critical', Math.max(critRisk, 12), '#DC2626'],
            ['High', Math.max(highRisk, 24), '#EA580C'],
            ['Moderate', Math.max(modRisk, 45), '#F59E0B'],
            ['Low', Math.max(lowRisk, 110), '#16A34A'],
          ]}
          center={String(totalWallets)}
          sub="wallets"
        />
      </Card>
    </div>

    <Row>
      <Card title="Users by status" style={{ flex: '1 1 300px' }}>
        <Donut
          items={[
            ['Active', active.length, '#16A34A'],
            ['Invited', invited.length, '#F59E0B'],
            ['Suspended', suspended.length, '#DC2626'],
          ]}
          center={String(s.users.length)}
          sub="accounts"
        />
      </Card>

      <Card title="Users by role" style={{ flex: '1 1 320px' }}>
        <HBars
          items={Object.keys(ROLE_NAMES)
            .filter((r) => s.users.some((u) => u.role === r))
            .map((r) => [ROLE_NAMES[r], s.users.filter((u) => u.role === r).length, '#1769E0'])}
        />
      </Card>

      <Card title="Activity volume" sub="Screening vs alerts vs audit events" style={{ flex: '1 1 320px' }}>
        <Bars
          vals={[342, alertsCount, Math.round(auditEvents24h / 10)]}
          labels={['Daily Scans', 'Alerts', 'Audit Logs (x10)']}
          cols={['#1769E0', '#EA580C', '#10B981']}
        />
      </Card>
    </Row>

    <Card
      title="Bank members"
      sub="Active compliance officers, investigators, reviewers, and their status."
      act={<Btn sm to={pathOf('BA_Users')}>Manage users</Btn>}
    >
      <DataTable
        tools={false}
        rows={rows}
        size={10}
        cols={[
          { h: 'Member', render: (u) => <Person n={u.name} sub={u.email} />, val: (u) => u.name },
          { h: 'Role', render: (u) => ROLE_NAMES[u.role] ?? u.role, val: (u) => ROLE_NAMES[u.role] ?? u.role },
          { h: 'Status', render: (u) => <Status s={u.status} />, val: (u) => u.status },
          { h: 'Assigned alerts', render: (u) => u.flaggedAlerts, val: (u) => u.flaggedAlerts },
        ]}
      />
    </Card>
  </>;
}

export default BaDash;
