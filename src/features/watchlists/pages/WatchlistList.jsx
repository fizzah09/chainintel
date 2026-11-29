import { MonitoringPanel } from '../../../components/domain/MonitoringPanel';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pathOf } from '../../../app/config/paths';
import { Btn, Card, Chip, Confirm, DataTable, Head, Kpis, useToast } from '../../../components/ui';
import { fd } from '../../../lib/format';
import { act, useStore } from '../../../mocks/store';

export function WatchList() {
  const s = useStore(); const nav = useNavigate(); const toast = useToast(); const [del, setDel] = useState(null);
  return <><Head title="Watchlists" desc="Group wallets you want to monitor and define alert rules per list." acts={<Btn kind="pri" icon="plus" to={pathOf('WatchlistCreate')}>Create watchlist</Btn>} /><MonitoringPanel />
    <Kpis items={[['Watchlists', s.watchlists.length, `${s.watchlists.filter((w) => w.scope !== 'Personal').length} shared`], ['Wallets watched', s.watchlists.reduce((n, w) => n + w.wallets.length, 0), 'Across all lists'], ['Alerts (7 days)', s.alerts.length, `${s.alerts.filter((a) => a.score >= 75).length} critical`, 'crit']]} />
    <Card><DataTable exportName="watchlists" search="Search watchlists" searchText={(w) => w.name + w.owner} rows={s.watchlists} filters={[{ label: 'Scope', options: ['Personal', 'Tenant', 'Platform'], test: (w, v) => w.scope === v }]}
      cols={[{ h: 'Name', render: (w) => <button className="link" onClick={() => { act.setCtx({ watchlist: w.id }); nav(pathOf('WatchlistDetail')); }}>{w.name}</button>, val: (w) => w.name }, { h: 'Scope', render: (w) => <Chip k="gray">{w.scope}</Chip>, val: (w) => w.scope }, { h: 'Wallets', render: (w) => w.wallets.length, val: (w) => w.wallets.length }, { h: 'Rule', render: (w) => (w.rule === 'any' ? 'Any activity' : `Score ≥ ${w.thr}`) }, { h: 'Owner', render: (w) => w.owner, val: (w) => w.owner }, { h: 'Updated', render: (w) => fd(w.updated), val: (w) => w.updated }, { h: '', render: (w) => <Btn sm kind="danger" disabled={w.scope === 'Platform' && !['pa', 'sa'].includes(s.session.role)} onClick={() => setDel(w)}>Delete</Btn> }]} defaultSort={{ i: 5, d: -1 }} /></Card>
    <Confirm open={!!del} danger title="Delete watchlist?" text={`"${del?.name}" and its ${del?.wallets.length} wallets will be removed. Existing alerts are kept.`} ok="Delete" onOk={() => { act.deleteWatchlist(del.id); toast('Watchlist deleted'); }} onClose={() => setDel(null)} /></>;
}

export default WatchList;
