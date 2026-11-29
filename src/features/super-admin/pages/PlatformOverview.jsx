import { Area, Bars, Card, Donut, Empty, Head, HBars, Kpis, SetRow, Status } from '../../../components/ui';
import { useStore } from '../../../mocks/store';

// SA-01: platform overview across all tenants and providers.
export function SaDash() {
  const s = useStore();
  const active = s.tenants.filter((t) => t.status === 'Active').length;
  const users = s.tenants.reduce((n, t) => n + t.users, 0);
  const errs = s.providers.length ? s.providers.reduce((n, p) => n + p.err, 0) / s.providers.length : 0;

  // Complaints metrics
  const complaints = s.complaints || [];
  const cmpActive = complaints.filter((c) => c.status === 'Open' || c.status === 'In progress').length;
  const cmpClosed = complaints.filter((c) => c.status === 'Resolved').length;

  return <>
    <Head title="Platform overview" desc="Health and usage across all tenants and providers." />

    <Kpis items={[
      ['Tenants', s.tenants.length, `${active} active`],
      ['Platform users', users, 'Across tenants'],
      ['Provider errors', `${errs.toFixed(1)}%`, `Alert above ${s.settings.errAlert}%`, errs > s.settings.errAlert ? 'crit' : undefined],
      ['Active complaints', cmpActive, 'Open & in progress', cmpActive > 0 ? 'warn' : undefined],
      ['Closed complaints', cmpClosed, 'Resolved'],
    ]} />

    <div className="grid-2-1">
      <Card title="Wallets analyzed per day" sub="Daily wallet screening volume across the platform">
        <Area series={[5200, 5810, 6420, 6110, 7200, 8140, 9820]} labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} />
      </Card>
      <Card title="Provider status" sub="Health of each data provider">
        {s.providers.length
          ? s.providers.map((p) => <SetRow key={p.id} title={p.name} desc={p.purpose}><Status s={p.on ? p.status : 'Disabled'} /></SetRow>)
          : <Empty icon="server" title="No providers configured" text="Add or enable a data provider to monitor its health here." />}
      </Card>
    </div>

    <div className="grid-1-2">
      <Card title="Tenant status" sub="Active vs suspended organisations">
        <Donut
          items={['Active', 'Suspended'].map((x, i) => [x, s.tenants.filter((t) => t.status === x).length, ['#16A34A', '#DC2626'][i]])}
          center={String(s.tenants.length)}
          sub="tenants"
        />
      </Card>
      <Card title="Users by tenant" sub="Seat distribution across tenants">
        {s.tenants.length
          ? <Bars vals={s.tenants.map((t) => t.users)} labels={s.tenants.map((t) => t.name.split(' ')[0])} />
          : <Empty icon="users" title="No tenants yet" text="Create a tenant in Tenant Management to see user distribution." />}
      </Card>
    </div>

    <Card title="API calls by provider" sub="24-hour request volume per integration">
      {s.providers.length
        ? <HBars items={s.providers.map((p) => [p.name, p.calls, '#1769E0'])} />
        : <Empty icon="activity" title="No API traffic recorded" text="Provider call metrics will appear once providers are active." />}
    </Card>
  </>;
}

export default SaDash;
