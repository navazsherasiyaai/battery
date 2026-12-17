import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Download,
  Filter,
  Kanban,
  Plus,
  Search,
  Tag,
  Upload,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { CrmContact, LeadStage, SegmentCondition } from '@/src/types/ecosystem';
import { formatINR } from '@/src/utils/formatters';

const LEAD_STAGES: { key: LeadStage; label: string }[] = [
  { key: 'new_lead', label: 'New Lead' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'qualified', label: 'Qualified' },
  { key: 'proposal_sent', label: 'Proposal Sent' },
  { key: 'negotiation', label: 'Negotiation' },
  { key: 'won', label: 'Won' },
  { key: 'lost', label: 'Lost' },
];

/* 1. CRM Overview Dashboard */
export const CrmDashboardPage: React.FC = () => {
  const crmContacts = useEcosystemStore((s) => s.crmContacts);
  const crmLeads = useEcosystemStore((s) => s.crmLeads);
  const crmSegments = useEcosystemStore((s) => s.crmSegments);
  const crmTags = useEcosystemStore((s) => s.crmTags);

  const pipelineValue = crmLeads
    .filter((l) => l.stage !== 'lost')
    .reduce((sum, l) => sum + l.estimatedValue, 0);
  const wonValue = crmLeads
    .filter((l) => l.stage === 'won')
    .reduce((sum, l) => sum + l.estimatedValue, 0);

  const stageData = LEAD_STAGES.map((st) => ({
    stage: st.label,
    count: crmLeads.filter((l) => l.stage === st.key).length,
    valueLakhs: Number(
      (
        crmLeads
          .filter((l) => l.stage === st.key)
          .reduce((s, l) => s + l.estimatedValue, 0) / 100000
      ).toFixed(2)
    ),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Customer CRM Overview</h1>
        <p className="text-xs text-slate-500 mt-1">
          Unified contact intelligence, 7-stage B2B/B2C sales pipeline, tags, and dynamic behavioral segments.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Total CRM Contacts</div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {crmContacts.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Active Pipeline Deals</div>
          <div className="text-2xl font-extrabold text-brand-600 tabular-nums mt-1">
            {crmLeads.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Pipeline Value</div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {formatINR(pipelineValue)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Closed Won Value</div>
          <div className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-1">
            {formatINR(wonValue)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Pipeline Value by Stage (₹ Lakhs)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE8DC" />
                <XAxis dataKey="stage" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="valueLakhs" fill="#12843D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
          <h2 className="text-base font-bold text-slate-900">
            Active Segments ({crmSegments.length}) & Tags ({crmTags.length})
          </h2>
          <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
            {crmSegments.slice(0, 7).map((seg) => (
              <div key={seg.id} className="py-2.5 flex justify-between">
                <span className="font-semibold text-slate-900">{seg.name}</span>
                <span className="font-mono font-bold text-brand-600">{seg.memberCount} contacts</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

/* 2. CRM Contacts, Tags & CSV Import Preview */
export const CrmContactsPage: React.FC<{ defaultTab?: 'contacts' | 'tags' }> = ({
  defaultTab = 'contacts',
}) => {
  const crmContacts = useEcosystemStore((s) => s.crmContacts);
  const crmTags = useEcosystemStore((s) => s.crmTags);
  const addCrmContact = useEcosystemStore((s) => s.addCrmContact);
  const updateCrmContact = useEcosystemStore((s) => s.updateCrmContact);
  const importCrmContactsBatch = useEcosystemStore((s) => s.importCrmContactsBatch);
  const createCrmTag = useEcosystemStore((s) => s.createCrmTag);

  const [tab, setTab] = useState<'contacts' | 'tags'>(defaultTab);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');

  const [csvText, setCsvText] = useState(
    'Siddharth Nair,9820991122,siddharth@demo.in,Kochi\nMeera Krishnan,9840112299,meera@demo.in,Chennai'
  );
  const [showCsvModal, setShowCsvModal] = useState(false);

  const [tagName, setTagName] = useState('');
  const [tagColor, setTagColor] = useState('#12843D');

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crmContacts.filter((c) =>
      q
        ? c.name.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
        : true
    );
  }, [crmContacts, search]);

  const parsedCsvPreview = useMemo(() => {
    return csvText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [n, p, e, c] = line.split(',').map((s) => s.trim());
        return { name: n || 'Demo Lead', phone: p || '9800000000', email: e || '', city: c || 'Delhi' };
      });
  }, [csvText]);

  const handleExportCsv = () => {
    const header = 'Name,Phone,Email,City,WhatsAppOptIn,LTV';
    const rows = crmContacts.map(
      (c) => `"${c.name}","${c.phone}","${c.email}","${c.city}",${c.whatsappOptIn},${c.lifetimeValue}`
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Voltora-CRM-Contacts.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported CRM contacts CSV');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-slate-900">
          CRM Contacts ({crmContacts.length}) & Tags ({crmTags.length})
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('contacts')}
            className={`px-3.5 py-2 rounded-xl border ${
              tab === 'contacts' ? 'bg-brand-dark text-white border-brand-dark' : 'bg-white border-slate-200'
            }`}
          >
            Contacts Directory
          </button>
          <button
            type="button"
            onClick={() => setTab('tags')}
            className={`px-3.5 py-2 rounded-xl border ${
              tab === 'tags' ? 'bg-brand-dark text-white border-brand-dark' : 'bg-white border-slate-200'
            }`}
          >
            Tags Manager
          </button>
        </div>
      </div>

      {tab === 'contacts' ? (
        <>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contact name, phone, city..."
                className="px-3 py-2 border border-slate-300 rounded-lg min-w-[240px]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCsvModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50"
                >
                  <Upload className="w-3.5 h-3.5" /> CSV Import Preview
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 font-semibold hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim() || !phone.trim()) return;
                addCrmContact({
                  name: name.trim(),
                  phone: phone.trim(),
                  whatsappNumber: phone.trim(),
                  email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '.')}@demo.in`,
                  city: city.trim() || 'Mumbai',
                  tags: ['New Contact'],
                  leadSource: 'Manual CRM',
                  lifetimeValue: 0,
                  totalOrders: 0,
                  assignedAgentName: 'Kiran Desai',
                  whatsappOptIn: false,
                  emailOptIn: false,
                  notes: 'Added via CRM Contacts desk',
                });
                setName('');
                setPhone('');
                setEmail('');
                setCity('');
                toast.success('Added CRM contact');
              }}
              className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-3 border-t border-slate-100"
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                required
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="WhatsApp Mobile"
                required
                className="px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-brand-dark text-white font-bold"
              >
                + Add Contact
              </button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">City & Source</th>
                    <th className="px-4 py-3">Tags</th>
                    <th className="px-4 py-3">LTV & Orders</th>
                    <th className="px-4 py-3">WhatsApp Opt-In</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {filteredContacts.map((c) => (
                    <tr key={c.id}>
                      <td data-label="Contact" className="px-4 py-3">
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {c.phone} · {c.email}
                        </div>
                      </td>
                      <td data-label="City & Source" className="px-4 py-3">
                        <div>{c.city}</div>
                        <div className="text-[11px] text-slate-500">{c.leadSource}</div>
                      </td>
                      <td data-label="Tags" className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {c.tags.map((tg) => (
                            <span
                              key={tg}
                              className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px]"
                            >
                              {tg}
                            </span>
                          ))}
                        </div>
                        <details className="mt-2">
                          <summary className="cursor-pointer text-brand-700">Manage tags</summary>
                          {[...new Set([...c.tags,...crmTags.map(t=>t.name)])].map(tag=><label className="block my-1" key={tag}>
                            <input type="checkbox" checked={c.tags.includes(tag)} onChange={e=>updateCrmContact(c.id,{tags:e.target.checked?[...c.tags,tag]:c.tags.filter(x=>x!==tag)})}/> {tag}
                          </label>)}
                        </details>
                      </td>
                      <td data-label="LTV & Orders" className="px-4 py-3">
                        <div className="font-bold text-slate-900">{formatINR(c.lifetimeValue)}</div>
                        <div className="text-[11px] text-slate-500">{c.totalOrders} orders</div>
                      </td>
                      <td data-label="WhatsApp Opt-In" className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            updateCrmContact(c.id, { whatsappOptIn: !c.whatsappOptIn })
                          }
                          className={`px-2.5 py-1 rounded font-semibold ${
                            c.whatsappOptIn
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {c.whatsappOptIn ? 'Opted In' : 'Opted Out'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-4 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!tagName.trim()) return;
              createCrmTag({
                name: tagName.trim(),
                color: tagColor,
                description: 'Custom CRM contact label',
              });
              setTagName('');
              toast.success('Created CRM tag');
            }}
            className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap gap-3 items-center"
          >
            <input
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              placeholder="New Tag Name (e.g. Solar Commercial)"
              required
              className="px-3 py-2 border border-slate-300 rounded-lg flex-1 min-w-[200px]"
            />
            <input
              type="color"
              value={tagColor}
              onChange={(e) => setTagColor(e.target.value)}
              className="w-10 h-9 border border-slate-300 rounded"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-brand-dark text-white font-bold">
              + Create Tag
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {crmTags.map((tg) => (
              <div
                key={tg.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: tg.color }}
                  />
                  <div>
                    <div className="font-bold text-slate-900">{tg.name}</div>
                    <div className="text-[11px] text-slate-500">{tg.description}</div>
                  </div>
                </div>
                <span className="font-mono font-bold text-slate-600">{tg.usageCount}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showCsvModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 text-xs">
            <h3 className="text-base font-extrabold text-slate-900">
              CSV Contacts Import Preview
            </h3>
            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-xl font-mono"
            />
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
              <div className="font-bold text-slate-700">
                Preview ({parsedCsvPreview.length} rows ready):
              </div>
              {parsedCsvPreview.map((r, i) => (
                <div key={i} className="text-[11px] text-slate-600">
                  {r.name} · {r.phone} · {r.email} · {r.city}
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 font-bold">
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  importCrmContactsBatch(
                    parsedCsvPreview.map((r) => ({
                      name: r.name,
                      phone: r.phone,
                      whatsappNumber: r.phone,
                      email: r.email || `${r.name.toLowerCase().replace(/\s+/g, '.')}@demo.in`,
                      city: r.city,
                      tags: ['CSV Imported'],
                      leadSource: 'CSV Batch Import',
                      lifetimeValue: 0,
                      totalOrders: 0,
                      assignedAgentName: 'Kiran Desai',
                      whatsappOptIn: false,
                      emailOptIn: false,
                      notes: 'Imported via CSV preview',
                    }))
                  );
                  setShowCsvModal(false);
                  toast.success(`Imported ${parsedCsvPreview.length} CRM contacts`);
                }}
                className="px-4 py-2 rounded-lg bg-brand-dark text-white"
              >
                Confirm Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 3. 7-Stage Drag-and-Drop Lead Pipeline */
export const CrmLeadsPipelinePage: React.FC = () => {
  const crmLeads = useEcosystemStore((s) => s.crmLeads);
  const addCrmLead = useEcosystemStore((s) => s.addCrmLead);
  const moveCrmLeadStage = useEcosystemStore((s) => s.moveCrmLeadStage);

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadValue, setLeadValue] = useState(45000);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          7-Stage Lead Sales Pipeline ({crmLeads.length})
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Drag and drop deals or select stage directly across all 7 CRM conversion columns.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!leadName.trim()) return;
          addCrmLead({
            name: leadName.trim(),
            phone: leadPhone.trim() || '+91 98111 22334',
            email: `${leadName.toLowerCase().replace(/\s+/g, '.')}@demo.in`,
            source: 'WhatsApp',
            stage: 'new_lead',
            estimatedValue: leadValue,
            assignedAgentName: 'Vikram Malhotra',
            tags: ['Inbound'],
            notes: 'Captured from Lead Pipeline quick add',
          });
          setLeadName('');
          setLeadPhone('');
          toast.success('Added new CRM lead');
        }}
        className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
      >
        <input
          value={leadName}
          onChange={(e) => setLeadName(e.target.value)}
          placeholder="Lead / Fleet Client Name"
          required
          className="px-3 py-2 border border-slate-300 rounded-lg"
        />
        <input
          value={leadPhone}
          onChange={(e) => setLeadPhone(e.target.value)}
          placeholder="Phone Number"
          className="px-3 py-2 border border-slate-300 rounded-lg font-mono"
        />
        <input
          type="number"
          value={leadValue}
          onChange={(e) => setLeadValue(Number(e.target.value))}
          className="px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-brand-dark text-white font-bold"
        >
          + Add Lead
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 items-start">
        {LEAD_STAGES.map((st) => {
          const cards = crmLeads.filter((l) => l.stage === st.key);
          const sumVal = cards.reduce((s, c) => s + c.estimatedValue, 0);
          return (
            <div
              key={st.key}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (!draggedId) return;
                moveCrmLeadStage(draggedId, st.key);
                setDraggedId(null);
                toast.success(`Moved deal to ${st.label}`);
              }}
              className="bg-slate-100/80 border border-slate-200 rounded-2xl p-2.5 space-y-2.5 min-h-[340px]"
            >
              <div className="px-1">
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
                  <span>{st.label}</span>
                  <span className="font-mono text-slate-500">{cards.length}</span>
                </div>
                <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                  {formatINR(sumVal)}
                </div>
              </div>

              <div className="space-y-2">
                {cards.map((lead) => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={() => setDraggedId(lead.id)}
                    className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 text-xs cursor-grab active:cursor-grabbing"
                  >
                    <div className="font-bold text-slate-900">{lead.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {lead.source} · {lead.assignedAgentName}
                    </div>
                    <div className="font-extrabold text-brand-700 tabular-nums">
                      {formatINR(lead.estimatedValue)}
                    </div>
                    <select
                      value={lead.stage}
                      onChange={(e) => moveCrmLeadStage(lead.id, e.target.value as LeadStage)}
                      className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded bg-slate-50"
                    >
                      {LEAD_STAGES.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 4. CRM Segments (13 Built-In + Custom AND/OR Builder) */
export const CrmSegmentsPage: React.FC = () => {
  const crmSegments = useEcosystemStore((s) => s.crmSegments);
  const createCrmSegment = useEcosystemStore((s) => s.createCrmSegment);

  const [name, setName] = useState('');
  const [logic, setLogic] = useState<'AND' | 'OR'>('AND');
  const [field, setField] = useState<SegmentCondition['field']>('lifetimeValue');
  const [operator, setOperator] = useState<SegmentCondition['operator']>('gt');
  const [value, setValue] = useState('25000');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createCrmSegment({
      name: name.trim(),
      description: `Custom ${logic} rule: ${field} ${operator} ${value}`,
      logic,
      conditions: [{ field, operator, value }],
    });
    setName('');
    toast.success('Created dynamic CRM audience segment');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Dynamic Audience Segments ({crmSegments.length})
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Includes 13 prebuilt behavioral cohorts plus custom AND/OR audience rules calculated dynamically against CRM Contacts.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-end text-xs"
      >
        <div className="md:col-span-2">
          <label className="block font-semibold text-slate-700 mb-1">Segment Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="High-Value Pune Buyers"
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <select
          value={logic}
          onChange={(e) => setLogic(e.target.value as 'AND' | 'OR')}
          className="px-3 py-2 border border-slate-300 rounded-lg bg-white font-bold"
        >
          <option value="AND">AND Logic</option>
          <option value="OR">OR Logic</option>
        </select>
        <select
          value={field}
          onChange={(e) => setField(e.target.value as SegmentCondition['field'])}
          className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
        >
          <option value="lifetimeValue">Lifetime Value (₹)</option>
          <option value="totalOrders">Total Orders</option>
          <option value="city">City</option>
          <option value="whatsappOptIn">WhatsApp Opt-In</option>
          <option value="tag">Contact Tag</option>
        </select>
        <div className="flex gap-1.5">
          <select
            value={operator}
            onChange={(e) => setOperator(e.target.value as SegmentCondition['operator'])}
            className="px-2 py-2 border border-slate-300 rounded-lg bg-white"
          >
            <option value="gt">&gt;</option>
            <option value="lt">&lt;</option>
            <option value="equals">=</option>
            <option value="contains">contains</option>
          </select>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-brand-dark text-white font-bold"
        >
          + Save Segment
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {crmSegments.map((seg) => (
          <div
            key={seg.id}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="font-bold text-slate-900 text-sm">{seg.name}</div>
              <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 font-mono font-bold">
                {seg.memberCount} contacts
              </span>
            </div>
            <p className="text-slate-600">{seg.description}</p>
            <div className="text-[11px] font-mono text-slate-400">
              {seg.isBuiltIn ? 'Built-in Segment' : `Custom (${seg.logic})`}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
