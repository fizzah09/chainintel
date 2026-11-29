import { pathOf } from '../../../app/config/paths';
import { Btn, Card, DataTable, Head, useToast } from '../../../components/ui';
import { num } from '../../../lib/format';
import { act, useStore } from '../../../mocks/store';

// SA-02: create and manage bank tenants.
export function SaTenants() {
  const s = useStore(); const toast = useToast();
  return <>
    <Head title="Tenant management" desc="Create and manage bank tenants." acts={<Btn kind="pri" icon="plus" to={pathOf('SA_TenantCreate')}>Create tenant</Btn>} />
    <Card>
      <DataTable exportName="tenants" search="Search tenants" searchText={(t) => t.id + t.name} rows={s.tenants}
        filters={[
          { label: 'Status', options: ['Active', 'Suspended'], test: (t, v) => t.status === v },
          { label: 'Plan', options: ['Enterprise', 'Professional', 'Evaluation'], test: (t, v) => t.plan === v },
        ]}
        cols={[
        { h: 'Tenant', render: (t) => <b>{t.name}</b>, val: (t) => t.name },
        { h: 'ID', render: (t) => <span className="mono">{t.id}</span>, val: (t) => t.id },
        { h: 'Plan', render: (t) => t.plan, val: (t) => t.plan },
        { h: 'Users', render: (t) => t.users, val: (t) => t.users },
        { h: 'Wallets', render: (t) => num(t.wallets), val: (t) => t.wallets },
        { h: 'Status', render: (t) => (
          <select
            aria-label={`Status for ${t.name}`}
            value={t.status}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const next = e.target.value;
              act.tenantStatus(t.id, next);
              toast(`${t.name} ${next === 'Active' ? 'activated' : 'suspended'}`);
            }}
            className={t.status === 'Active' ? 'chip ok' : 'chip bad'}
            style={{ border: '1px solid transparent', cursor: 'pointer', font: 'inherit', fontSize: 12, fontWeight: 600, padding: '3px 8px', borderRadius: 6 }}
          >
            <option value="Active" style={{ background: '#fff', color: '#0F172A' }}>Active</option>
            <option value="Suspended" style={{ background: '#fff', color: '#0F172A' }}>Suspended</option>
          </select>
        ), val: (t) => t.status },
      ]} />
    </Card>
  </>;
}

export default SaTenants;
