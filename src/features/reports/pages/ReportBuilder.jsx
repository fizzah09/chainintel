import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pathOf } from '../../../app/config/paths';
import { Btn, Card, Check, Head, Icon, Note, SelectIn, SetRow, TextIn, Toggle, useToast } from '../../../components/ui';
import { SECS } from '../shared';
import { isAddr, sh } from '../../../lib/format';
import { act, can, useStore } from '../../../mocks/store';

const TEMPLATES = [
  { id: 'Wallet', label: 'Wallet Risk Assessment', icon: 'activity', desc: 'Screen an on-chain address for sanctions, mixer exposure, and risk score' },
  { id: 'Case', label: 'Case Investigation Summary', icon: 'briefcase', desc: 'Summary of findings, evidence log, and subject addresses for an investigation' },
  { id: 'Compliance', label: 'Compliance Audit Report', icon: 'shield', desc: 'Platform-level compliance overview, policy thresholds, and active alerts' },
  { id: 'Alerts', label: 'Alerts & Incident Digest', icon: 'alert', desc: 'Detailed log of triggered high-risk alerts and review actions' },
];

export function ReportBuilder() {
  const s = useStore();
  const nav = useNavigate();
  const toast = useToast();

  const [type, setType] = useState('Wallet');
  const [subject, setSubject] = useState(s.ctx.reportSubject || s.ctx.wallet || (s.recent?.[0] || ''));
  const [title, setTitle] = useState('');
  const [timeRange, setTimeRange] = useState('30d');
  const [depthHops, setDepthHops] = useState(2);
  const [riskThreshold, setRiskThreshold] = useState(60);
  const [format, setFormat] = useState('pdf');
  const [includeVisuals, setIncludeVisuals] = useState(true);
  const [secs, setSecs] = useState(SECS.slice(0, 4).concat(SECS[5]));
  const [err, setErr] = useState({});

  const toggleSec = (sec) => {
    setErr((prev) => ({ ...prev, secs: undefined }));
    if (secs.includes(sec)) {
      setSecs(secs.filter((x) => x !== sec));
    } else {
      setSecs([...secs, sec]);
    }
  };

  const selectAllSecs = () => setSecs([...SECS]);
  const clearSecs = () => setSecs([]);

  const pickPresetWallet = (addr) => {
    setSubject(addr);
    setErr((prev) => ({ ...prev, subject: undefined }));
  };

  const go = () => {
    const e = {};
    if (type === 'Wallet' && !isAddr(subject.trim())) {
      e.subject = 'Enter a valid 0x Ethereum wallet address.';
    }
    if (type === 'Case' && !s.cases.some((c) => c.id === subject)) {
      e.subject = 'Please choose a valid existing case.';
    }
    if (!secs.length) {
      e.secs = 'Select at least one section to include in the report.';
    }
    if (!can(s, 'export_reports')) {
      e.perm = 'Your role cannot generate reports.';
    }

    setErr(e);
    if (Object.keys(e).length) return;

    const finalTitle = title.trim() || (
      type === 'Wallet'
        ? `Wallet Risk Assessment (${sh(subject, 8, 4)})`
        : type === 'Case'
        ? `Case Summary ${subject}`
        : `${type} Audit Report`
    );

    act.createReport({
      title: finalTitle,
      type,
      subject: subject || s.settings.orgName,
      sections: secs,
      meta: {
        timeRange,
        depthHops,
        riskThreshold,
        format,
        includeVisuals,
      },
    });

    toast('Report successfully generated');
    nav(pathOf('ReportLibrary'));
  };

  return (
    <>
      <Head
        title="Generate report"
        desc="Configure customized audit reports, wallet screenings, or investigation summaries."
        acts={
          <div style={{ display: 'flex', gap: 10 }}>
            <Btn onClick={() => nav(pathOf('ReportLibrary'))}>View report library</Btn>
            <Btn kind="pri" icon="report" onClick={go}>Generate report</Btn>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.9fr) minmax(0, 1.1fr)', gap: 20, alignItems: 'start' }}>
        {/* Main Configuration Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card title="1. Select template">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {TEMPLATES.map((t) => {
                const active = type === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setType(t.id);
                      setErr({});
                      if (t.id === 'Case' && s.cases.length) setSubject(s.cases[0].id);
                      else if (t.id === 'Wallet') setSubject(s.ctx.wallet || s.recent?.[0] || '');
                      else setSubject(s.settings.orgName);
                    }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      padding: '14px 16px',
                      borderRadius: 10,
                      border: active ? '2px solid var(--pri)' : '1px solid #E2E8F0',
                      background: active ? '#EFF6FF' : '#fff',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      position: 'relative',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between', marginBottom: 6 }}>
                      <b style={{ color: active ? 'var(--pri)' : '#0F172A', fontSize: 13.5 }}>{t.label}</b>
                      {active && (
                        <span style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--pri)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11 }}>
                          ✓
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: 12, color: '#64748B', lineHeight: 1.4 }}>{t.desc}</span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card title="2. Scope and parameters">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {type === 'Wallet' && (
                <div>
                  <TextIn
                    label="Wallet address (0x...)"
                    req
                    value={subject}
                    onChange={(val) => {
                      setSubject(val);
                      setErr((prev) => ({ ...prev, subject: undefined }));
                    }}
                    placeholder="e.g. 0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"
                    err={err.subject}
                  />
                  {s.recent?.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, color: '#64748B' }}>Quick pick recent:</span>
                      {s.recent.slice(0, 3).map((addr) => (
                        <button
                          key={addr}
                          type="button"
                          className="btn xs"
                          style={{ fontFamily: 'var(--mono)', fontSize: 11 }}
                          onClick={() => pickPresetWallet(addr)}
                        >
                          {sh(addr, 8, 4)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {type === 'Case' && (
                <SelectIn
                  label="Investigation case"
                  req
                  value={subject}
                  onChange={(val) => {
                    setSubject(val);
                    setErr((prev) => ({ ...prev, subject: undefined }));
                  }}
                  options={s.cases.map((c) => [c.id, `${c.id} · ${c.title} (${c.status})`])}
                  err={err.subject}
                />
              )}

              {(type === 'Compliance' || type === 'Alerts') && (
                <TextIn
                  label="Organisation or department scope"
                  value={subject}
                  onChange={setSubject}
                  placeholder="e.g. Example Bank Treasury & Compliance"
                />
              )}

              <TextIn
                label="Custom report title (optional)"
                value={title}
                onChange={setTitle}
                placeholder="Leave blank for auto-generated title"
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 4 }}>
                <SelectIn
                  label="Observation time window"
                  value={timeRange}
                  onChange={setTimeRange}
                  options={[
                    ['24h', 'Last 24 Hours'],
                    ['7d', 'Last 7 Days'],
                    ['30d', 'Last 30 Days'],
                    ['90d', 'Last 90 Days'],
                    ['all', 'All-time History'],
                  ]}
                />

                <SelectIn
                  label="Export format"
                  value={format}
                  onChange={setFormat}
                  options={[
                    ['pdf', 'PDF Document (.pdf)'],
                    ['csv', 'Raw Data CSV (.csv)'],
                    ['json', 'Structured JSON (.json)'],
                  ]}
                />
              </div>

              {/* Sliders & Depth controls */}
              <div style={{ background: '#F8FAFC', borderRadius: 8, padding: 16, border: '1px solid #E2E8F0', marginTop: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <b style={{ fontSize: 13, color: '#0F172A' }}>Transaction trace depth: {depthHops} {depthHops === 1 ? 'hop' : 'hops'}</b>
                  <span style={{ fontSize: 12, color: '#64748B' }}>1 to 4 counterparties deep</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="1"
                  value={depthHops}
                  onChange={(e) => setDepthHops(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--pri)', cursor: 'pointer' }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, marginBottom: 8 }}>
                  <b style={{ fontSize: 13, color: '#0F172A' }}>Flagging risk threshold: Score ≥ {riskThreshold}</b>
                  <span style={{ fontSize: 12, color: riskThreshold >= 75 ? 'var(--crit)' : 'var(--warn)' }}>
                    {riskThreshold >= 75 ? 'Critical Risk Only' : riskThreshold >= 50 ? 'Moderate & High Risk' : 'All Flagged Activity'}
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="90"
                  step="5"
                  value={riskThreshold}
                  onChange={(e) => setRiskThreshold(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--pri)', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
                <div>
                  <b style={{ fontSize: 13, display: 'block', color: '#0F172A' }}>Include visual graphs & charts</b>
                  <span style={{ fontSize: 12, color: '#64748B' }}>Attach transaction flow diagrams and risk tier gauges into PDF</span>
                </div>
                <Toggle on={includeVisuals} onChange={setIncludeVisuals} label="Include visuals" />
              </div>
            </div>
          </Card>
        </div>

        {/* Sections Selection Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card
            title="3. Report sections"
            sub="Check which chapters and annexures to include"
            act={
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn xs" onClick={selectAllSecs}>All</button>
                <button type="button" className="btn xs" onClick={clearSecs}>None</button>
              </div>
            }
          >
            {err.secs && (
              <div style={{ marginBottom: 12 }}>
                <Note k="bad">{err.secs}</Note>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {SECS.map((sName) => {
                const on = secs.includes(sName);
                return (
                  <div
                    key={sName}
                    onClick={() => toggleSec(sName)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: 6,
                      background: on ? '#F8FAFC' : '#fff',
                      border: '1px solid #E2E8F0',
                      cursor: 'pointer',
                      transition: 'background 0.15s ease',
                      userSelect: 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Check
                        on={on}
                        onChange={() => toggleSec(sName)}
                        label={sName}
                      />
                      <span style={{ fontSize: 13, color: on ? '#0F172A' : '#64748B', fontWeight: on ? 500 : 400 }}>
                        {sName}
                      </span>
                    </div>
                    <span style={{ fontSize: 11, color: on ? 'var(--pri)' : '#94A3B8', fontWeight: 600 }}>
                      {on ? 'Included' : 'Omitted'}
                    </span>
                  </div>
                );
              })}
            </div>

            {err.perm && (
              <div style={{ marginTop: 16 }}>
                <Note k="bad">{err.perm}</Note>
              </div>
            )}

            <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Btn kind="pri" icon="report" onClick={go} style={{ width: '100%', justifyContent: 'center' }}>
                Generate report ({secs.length} sections)
              </Btn>
              <Btn onClick={() => nav(pathOf('ReportLibrary'))} style={{ width: '100%', justifyContent: 'center' }}>
                Cancel
              </Btn>
            </div>
          </Card>

          {/* Report Summary Card */}
          <Card title="Summary preview">
            <div style={{ fontSize: 12.5, color: '#475569', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Selected template:</span>
                <b style={{ color: '#0F172A' }}>{type}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Format:</span>
                <b style={{ color: '#0F172A', textTransform: 'uppercase' }}>{format}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Trace depth:</span>
                <b style={{ color: '#0F172A' }}>{depthHops} Hops</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Risk score filter:</span>
                <b style={{ color: '#0F172A' }}>≥ {riskThreshold}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Visual diagrams:</span>
                <b style={{ color: '#0F172A' }}>{includeVisuals ? 'Enabled' : 'Disabled'}</b>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

export default ReportBuilder;
