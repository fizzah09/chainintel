import { Card, DataTable, Head, Person, useToast } from '../../../components/ui';
import { fd } from '../../../lib/format';
import { ROLE_NAMES } from '../../../mocks/seed';
import { act, useStore } from '../../../mocks/store';

// SA-07: platform-level users and their roles.
export function SaUsers() {
  const s = useStore(); const toast = useToast();
  const isPa = s.session.role === 'pa';
  const me = s.users.find((u) => u.email?.toLowerCase() === s.session.email?.toLowerCase());
  const myBank = me?.bank || 'Chain Intel Platform';
  const rows = isPa ? s.users : s.users.filter((u) => (u.bank || s.settings.orgName) === myBank);
  const banks = [...new Set(rows.map((u) => u.bank || s.settings.orgName))];
  const filters = [
    ...(isPa ? [{ label: 'Bank', options: banks, test: (u, v) => (u.bank || s.settings.orgName) === v }] : []),
    { label: 'Status', options: ['Active', 'Suspended'], test: (u, v) => u.status === v },
    { label: 'Role', options: Object.values(ROLE_NAMES), test: (u, v) => ROLE_NAMES[u.role] === v },
  ];
  return <>
    <Head title="Platform users" desc={isPa ? 'Users across all banks and platform roles.' : `Users in ${myBank}.`} />
    <Card>
      <DataTable exportName="users" search="Search users or banks" searchText={(u) => u.name + u.email + (u.bank || '')} rows={rows}
        filters={filters}
        cols={[
        { h: 'User', render: (u) => <Person n={u.name} sub={u.email} />, val: (u) => u.name },
        { h: 'Role', render: (u) => ROLE_NAMES[u.role], val: (u) => ROLE_NAMES[u.role] },
        { h: 'Bank', render: (u) => u.bank || s.settings.orgName, val: (u) => u.bank || s.settings.orgName },
        { h: 'Status', render: (u) => (
          <select
            aria-label={`Status for ${u.name}`}
            value={u.status}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const next = e.target.value;
              act.userPatch(u.id, { status: next }, `User ${next.toLowerCase()}`);
              toast(`${u.name} ${next === 'Active' ? 'activated' : 'suspended'}`);
            }}
            className={u.status === 'Active' ? 'chip ok' : 'chip bad'}
            style={{ border: '1px solid transparent', cursor: 'pointer', font: 'inherit', fontSize: 12, fontWeight: 600, padding: '3px 8px', borderRadius: 6 }}
          >
            <option value="Active" style={{ background: '#fff', color: '#0F172A' }}>Active</option>
            <option value="Suspended" style={{ background: '#fff', color: '#0F172A' }}>Suspended</option>
          </select>
        ), val: (u) => u.status },
        { h: 'Last active', render: (u) => (u.last ? fd(u.last) : '—') },
      ]} />
    </Card>
  </>;
}

export default SaUsers;
