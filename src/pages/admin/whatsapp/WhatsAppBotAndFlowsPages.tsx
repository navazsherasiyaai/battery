import React, { useCallback, useMemo, useState } from 'react';
import {
  addEdge,
  Background,
  Connection,
  Controls,
  Edge,
  MiniMap,
  Node,
  OnEdgesChange,
  OnNodesChange,
  ReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Download,
  GitBranch,
  Play,
  Plus,
  Redo2,
  Save,
  Send,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { ChatbotConfig, VisualFlowDefinition } from '@/src/types/ecosystem';

/* 1. AI & Rule-Based Hybrid Chatbot Configuration + Playground */
export const WhatsAppChatbotPage: React.FC = () => {
  const chatbotConfig = useEcosystemStore((s) => s.chatbotConfig);
  const visualFlows = useEcosystemStore((s) => s.visualFlows);
  const updateChatbotConfig = useEcosystemStore((s) => s.updateChatbotConfig);
  const toggleChatbotRule = useEcosystemStore((s) => s.toggleChatbotRule);
  const addChatbotRule = useEcosystemStore((s) => s.addChatbotRule);
  const addChatbotKbEntry = useEcosystemStore((s) => s.addChatbotKbEntry);

  const [testInput, setTestInput] = useState('Price for Swift diesel battery 35Ah?');
  const [testLog, setTestLog] = useState<
    { query: string; intent: string; confidence: number; reply: string; handoff: boolean }[]
  >([]);

  const [ruleName, setRuleName] = useState('');
  const [ruleKeywords, setRuleKeywords] = useState('');
  const [ruleReply, setRuleReply] = useState('');

  const [kbTopic, setKbTopic] = useState('');
  const [kbQ, setKbQ] = useState('');
  const [kbA, setKbA] = useState('');

  const handleTestPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    const q = testInput.trim();
    if (!q) return;
    const lower = q.toLowerCase();

    const matchedRule = chatbotConfig.rules.find(
      (r) => r.isActive && r.keywords.some((kw) => lower.includes(kw.toLowerCase()))
    );
    const matchedKb = chatbotConfig.knowledgeBase.find(
      (kb) =>
        lower.includes(kb.topic.toLowerCase()) ||
        kb.question
          .toLowerCase()
          .split(' ')
          .some((w) => w.length > 4 && lower.includes(w))
    );
    const matchedFlow = visualFlows.find(
      (fl) => fl.isActive && lower.includes(fl.triggerKeyword.toLowerCase())
    );
    const forceHandoff = chatbotConfig.autoHandoffKeywords.some((kw) =>
      lower.includes(kw.toLowerCase())
    );

    if (forceHandoff) {
      setTestLog((prev) => [
        {
          query: q,
          intent: 'human_escalation',
          confidence: 0.96,
          reply: 'Connecting you to a live Bombay Batteries Battery Specialist in the Shared Inbox right away.',
          handoff: true,
        },
        ...prev,
      ]);
      return;
    }

    if (matchedRule) {
      setTestLog((prev) => [
        {
          query: q,
          intent: matchedRule.intent,
          confidence: 0.92,
          reply: matchedRule.responseText,
          handoff: matchedRule.handoffToHuman,
        },
        ...prev,
      ]);
      return;
    }

    if (matchedKb) {
      setTestLog((prev) => [
        {
          query: q,
          intent: `kb_${matchedKb.topic.toLowerCase().replace(/\s+/g, '_')}`,
          confidence: 0.87,
          reply: matchedKb.answer,
          handoff: false,
        },
        ...prev,
      ]);
      return;
    }

    if (matchedFlow) {
      setTestLog((prev) => [
        {
          query: q,
          intent: `flow:${matchedFlow.name}`,
          confidence: 0.89,
          reply: `Triggered Visual Flow "${matchedFlow.name}" (${matchedFlow.nodes.length} steps).`,
          handoff: false,
        },
        ...prev,
      ]);
      return;
    }

    setTestLog((prev) => [
      {
        query: q,
        intent: 'fallback',
        confidence: 0.42,
        reply: chatbotConfig.fallbackMessage,
        handoff: chatbotConfig.confidenceThreshold > 0.5,
      },
      ...prev,
    ]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          AI & Rule-Based Chatbot Studio
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Hybrid bot engine combining keyword rules, FAQ Knowledge Base, business hours, and human handoff (Demo).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Mode, Messages & Rules */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
            <h2 className="text-base font-bold text-slate-900">Bot Engine & Schedule</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Bot Mode</label>
                <select
                  value={chatbotConfig.mode}
                  onChange={(e) =>
                    updateChatbotConfig({ mode: e.target.value as ChatbotConfig['mode'] })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                >
                  <option value="hybrid">Hybrid (Rules + AI Sim)</option>
                  <option value="rule_based">Strict Rule-Based</option>
                  <option value="ai">Conversational AI (Demo)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Business Hours</label>
                <div className="flex gap-2">
                  <input
                    value={chatbotConfig.businessHoursStart}
                    onChange={(e) => updateChatbotConfig({ businessHoursStart: e.target.value })}
                    className="w-full px-2 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                  <input
                    value={chatbotConfig.businessHoursEnd}
                    onChange={(e) => updateChatbotConfig({ businessHoursEnd: e.target.value })}
                    className="w-full px-2 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Confidence Threshold
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="0.1"
                  max="0.95"
                  value={chatbotConfig.confidenceThreshold}
                  onChange={(e) =>
                    updateChatbotConfig({ confidenceThreshold: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Welcome Message</label>
              <textarea
                rows={2}
                value={chatbotConfig.welcomeMessage}
                onChange={(e) => updateChatbotConfig({ welcomeMessage: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Fallback / Unrecognized Query Message
              </label>
              <textarea
                rows={2}
                value={chatbotConfig.fallbackMessage}
                onChange={(e) => updateChatbotConfig({ fallbackMessage: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
          </section>

          {/* Intent Rules */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 text-xs">
            <h2 className="text-base font-bold text-slate-900">
              Keyword Trigger Rules ({chatbotConfig.rules.length})
            </h2>
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {chatbotConfig.rules.map((r) => (
                <div key={r.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900">{r.name}</div>
                    <div className="font-mono text-[11px] text-brand-600 mt-0.5">
                      Keywords: {r.keywords.join(', ')}
                    </div>
                    <div className="text-slate-600 mt-1">{r.responseText}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleChatbotRule(r.id)}
                    className={`px-2.5 py-1 rounded font-semibold shrink-0 ${
                      r.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {r.isActive ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                placeholder="Rule Name"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                value={ruleKeywords}
                onChange={(e) => setRuleKeywords(e.target.value)}
                placeholder="keywords, comma, separated"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
              <div className="flex gap-2">
                <input
                  value={ruleReply}
                  onChange={(e) => setRuleReply(e.target.value)}
                  placeholder="Bot reply..."
                  className="px-3 py-2 border border-slate-300 rounded-lg flex-1"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!ruleName.trim() || !ruleKeywords.trim() || !ruleReply.trim()) return;
                    addChatbotRule({
                      name: ruleName.trim(),
                      keywords: ruleKeywords.split(',').map((k) => k.trim()).filter(Boolean),
                      intent: ruleName.toLowerCase().replace(/\s+/g, '_'),
                      responseText: ruleReply.trim(),
                      handoffToHuman: false,
                      isActive: true,
                    });
                    setRuleName('');
                    setRuleKeywords('');
                    setRuleReply('');
                    toast.success('Added chatbot intent rule');
                  }}
                  className="px-3 py-2 rounded-lg bg-brand-dark text-white font-bold"
                >
                  Add
                </button>
              </div>
            </div>
          </section>

          {/* Knowledge Base */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="text-base font-bold text-slate-900">
              FAQ Knowledge Base ({chatbotConfig.knowledgeBase.length})
            </h2>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {chatbotConfig.knowledgeBase.map((kb) => (
                <div key={kb.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="font-bold text-slate-900">
                    [{kb.topic}] {kb.question}
                  </div>
                  <div className="text-slate-600 mt-1">{kb.answer}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
              <input
                value={kbTopic}
                onChange={(e) => setKbTopic(e.target.value)}
                placeholder="Topic (e.g. Warranty)"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                value={kbQ}
                onChange={(e) => setKbQ(e.target.value)}
                placeholder="Question"
                className="px-3 py-2 border border-slate-300 rounded-lg"
              />
              <div className="flex gap-2">
                <input
                  value={kbA}
                  onChange={(e) => setKbA(e.target.value)}
                  placeholder="Answer"
                  className="px-3 py-2 border border-slate-300 rounded-lg flex-1"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!kbTopic.trim() || !kbQ.trim() || !kbA.trim()) return;
                    addChatbotKbEntry({
                      topic: kbTopic.trim(),
                      question: kbQ.trim(),
                      answer: kbA.trim(),
                    });
                    setKbTopic('');
                    setKbQ('');
                    setKbA('');
                    toast.success('Added FAQ KB entry');
                  }}
                  className="px-3 py-2 rounded-lg bg-brand-dark text-white font-bold"
                >
                  Add
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Interactive Chatbot Test Playground */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 h-fit sticky top-24">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-brand-600" />
            <h2 className="text-base font-bold text-slate-900">Chatbot Test Playground (Demo)</h2>
          </div>
          <form onSubmit={handleTestPrompt} className="flex gap-2 text-xs">
            <input
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder="Test user prompt (e.g. warranty, custom order, agent)..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-xl"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-600 text-white font-bold hover:bg-brand-700"
            >
              Simulate
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {[
              'Price for Swift battery?',
              'Check order status',
              'Need custom solar build',
              'Talk to human agent',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setTestInput(sample)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                {sample}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto">
            {testLog.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                Run a prompt above to inspect matched intent, confidence score, and human handoff behavior.
              </div>
            ) : (
              testLog.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                >
                  <div className="font-semibold text-slate-900">Customer: &ldquo;{item.query}&rdquo;</div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-brand-100 text-brand-800">
                      Intent: {item.intent}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                      Conf: {Math.round(item.confidence * 100)}%
                    </span>
                    {item.handoff && (
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                        Handoff Triggered
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-700">
                    {item.reply}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

/* 2. No-Code Visual Flow Builder (@xyflow/react v13) */
const PALETTE_GROUPS: { group: string; items: { nodeType: string; label: string; summary: string }[] }[] = [
  {
    group: 'Triggers (6)',
    items: [
      { nodeType: 'trigger_keyword', label: 'Keyword Match', summary: 'Inbound keyword match' },
      { nodeType: 'trigger_new_contact', label: 'New Contact', summary: 'First-time WhatsApp contact' },
      { nodeType: 'trigger_order_event', label: 'Order Event', summary: 'Order placed / updated' },
      { nodeType: 'trigger_payment_event', label: 'Payment Event', summary: 'Payment link webhook' },
      { nodeType: 'trigger_abandoned_cart', label: 'Abandoned Cart', summary: 'Checkout drop-off detected' },
      { nodeType: 'trigger_webhook', label: 'Webhook Trigger', summary: 'External API inbound hook' },
    ],
  },
  {
    group: 'Actions (7)',
    items: [
      { nodeType: 'action_send_message', label: 'Send Message', summary: 'Send WhatsApp text reply' },
      { nodeType: 'action_button_msg', label: 'Send Button Message', summary: 'Quick-reply buttons (max 3)' },
      { nodeType: 'action_list_msg', label: 'Send List Message', summary: 'Interactive menu rows' },
      { nodeType: 'action_product_list', label: 'Send Product List', summary: 'Sync catalog SKU cards' },
      { nodeType: 'action_send_template', label: 'Send Template', summary: 'Approved Meta template' },
      { nodeType: 'action_payment_link', label: 'Send Payment Link', summary: 'Demo UPI / Card checkout link' },
      { nodeType: 'action_ask_question', label: 'Ask Question', summary: 'Capture user attribute input' },
    ],
  },
  {
    group: 'Logic & Integration (5)',
    items: [
      { nodeType: 'logic_condition', label: 'Condition (If/Else)', summary: 'Evaluate variable branch' },
      { nodeType: 'logic_delay', label: 'Delay Timer', summary: 'Wait minutes/hours' },
      { nodeType: 'logic_wait_reply', label: 'Wait for Reply', summary: 'Pause until customer replies' },
      { nodeType: 'logic_assign_agent', label: 'Assign to Agent', summary: 'Route to Shared Inbox agent' },
      { nodeType: 'logic_tag_webhook_handoff', label: 'Add Tag / API / Handoff', summary: 'CRM tag, API call, or human handoff' },
    ],
  },
];

type BuilderNodeData = {
  label: string;
  nodeType: string;
  configSummary: string;
  messageBody?: string;
  conditionExpr?: string;
  delaySeconds?: number;
  tagValue?: string;
  agentName?: string;
  templateName?: string;
  apiEndpoint?: string;
} & Record<string, unknown>;

export const WhatsAppFlowBuilderPage: React.FC = () => {
  const visualFlows = useEcosystemStore((s) => s.visualFlows);
  const saveVisualFlow = useEcosystemStore((s) => s.saveVisualFlow);
  const createVisualFlow = useEcosystemStore((s) => s.createVisualFlow);
  const recordVisualFlowExecution = useEcosystemStore((s) => s.recordVisualFlowExecution);

  const [selectedFlowId, setSelectedFlowId] = useState(visualFlows[0]?.id || '');
  const activeFlow =
    visualFlows.find((f) => f.id === selectedFlowId) || visualFlows[0];

  const [nodes, setNodes] = useState<Node<BuilderNodeData>[]>(() =>
    (activeFlow?.nodes || []).map((n) => ({
      id: n.id,
      position: n.position,
      data: { ...n.data },
    }))
  );
  const [edges, setEdges] = useState<Edge[]>(() => activeFlow?.edges || []);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [history, setHistory] = useState<{ nodes: Node<BuilderNodeData>[]; edges: Edge[] }[]>([]);
  const [redoStack, setRedoStack] = useState<{ nodes: Node<BuilderNodeData>[]; edges: Edge[] }[]>([]);
  const [testExecutionLogs, setTestExecutionLogs] = useState<string[]>([]);
  const [newFlowName, setNewFlowName] = useState('');
  const [keyword,setKeyword]=useState(activeFlow?.triggerKeyword||'');

  const switchFlow = (flow: VisualFlowDefinition) => {
    setSelectedFlowId(flow.id);
    setKeyword(flow.triggerKeyword);
    setNodes(flow.nodes.map((n) => ({ id: n.id, position: n.position, data: { ...n.data } })));
    setEdges(flow.edges);
    setSelectedNodeId(null);
    setHistory([]);
    setRedoStack([]);
    setTestExecutionLogs([]);
  };

  const pushHistorySnapshot = useCallback(() => {
    setHistory((prev) => [...prev.slice(-15), { nodes, edges }]);
    setRedoStack([]);
  }, [nodes, edges]);

  const onNodesChange: OnNodesChange<Node<BuilderNodeData>> = useCallback((changes) => {
    setNodes((nds) => changes.applyTo(nds));
  }, []);

  const onEdgesChange: OnEdgesChange<Edge> = useCallback((changes) => {
    setEdges((eds) => changes.applyTo(eds));
  }, []);

  const onConnect = useCallback(
    (connection: Connection) => {
      pushHistorySnapshot();
      setEdges((eds) => addEdge(connection, eds));
    },
    [pushHistorySnapshot]
  );

  const addNodeFromPalette = (item: { nodeType: string; label: string; summary: string }) => {
    pushHistorySnapshot();
    const id = `n-${Date.now().toString().slice(-5)}`;
    const newNode: Node<BuilderNodeData> = {
      id,
      position: { x: 120 + (nodes.length % 4) * 210, y: 80 + Math.floor(nodes.length / 4) * 140 },
      data: {
        label: item.label,
        nodeType: item.nodeType,
        configSummary: item.summary,
        messageBody: item.nodeType.startsWith('action_')
          ? 'Sample automated WhatsApp message from Bombay Batteries Flow.'
          : undefined,
      },
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(id);
    toast.success(`Added ${item.label} node`);
  };

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  const handleSave = () => {
    if (!activeFlow) return;
    saveVisualFlow({
      ...activeFlow,
      triggerKeyword:keyword.trim()||activeFlow.triggerKeyword,
      nodes: nodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: {
          label: String(n.data.label || 'Node'),
          nodeType: String(n.data.nodeType || 'action_send_message'),
          configSummary: String(n.data.configSummary || ''),
          messageBody: n.data.messageBody,
          conditionExpr: n.data.conditionExpr,
          delaySeconds: n.data.delaySeconds,
          tagValue: n.data.tagValue,
          agentName: n.data.agentName,
          templateName: n.data.templateName,
          apiEndpoint: n.data.apiEndpoint,
        },
      })),
      edges: edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: typeof e.label === 'string' ? e.label : undefined,
      })),
    });
    toast.success(`Saved Visual Flow "${activeFlow.name}"`);
  };

  const handleValidateBranches = () => {
    const connectedIds = new Set<string>();
    edges.forEach((e) => {
      connectedIds.add(e.source);
      connectedIds.add(e.target);
    });
    const orphanNodes = nodes.filter((n) => !connectedIds.has(n.id));
    if (nodes.length === 0) {
      toast.error('Flow has no nodes.');
      return;
    }
    if (orphanNodes.length > 0 && nodes.length > 1) {
      toast.warning(
        `Validation warning: ${orphanNodes.length} disconnected node(s): ${orphanNodes.map((o) => o.data.label).join(', ')}`
      );
      return;
    }
    toast.success(`Branch validation passed (${nodes.length} nodes, ${edges.length} connections).`);
  };

  const handleRunTest = () => {
    if (!activeFlow) return;
    recordVisualFlowExecution(activeFlow.id);
    const steps = nodes.map(
      (n, idx) => `Step ${idx + 1} [${n.data.nodeType}]: ${n.data.label} — ${n.data.configSummary}`
    );
    setTestExecutionLogs([
      `Executed "${activeFlow.name}" (Demo Run @ ${new Date().toLocaleTimeString()})`,
      ...steps,
    ]);
    toast.success(`Simulated flow run for "${activeFlow.name}"`);
  };

  const handleAutoLayout = () => {
    pushHistorySnapshot();
    setNodes((prev) =>
      prev.map((n, idx) => ({
        ...n,
        position: { x: 80 + (idx % 3) * 260, y: 70 + Math.floor(idx / 3) * 140 },
      }))
    );
  };

  const handleExportJson = () => {
    if (!activeFlow) return;
    const blob = new Blob([JSON.stringify({ ...activeFlow, nodes, edges }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeFlow.id}.flow.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported flow JSON');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as VisualFlowDefinition;
      if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
        throw new Error('Invalid flow schema');
      }
      pushHistorySnapshot();
      setNodes(parsed.nodes.map((n) => ({ id: n.id, position: n.position, data: { ...n.data } })));
      setEdges(parsed.edges);
      toast.success(`Imported flow JSON (${parsed.nodes.length} nodes)`);
    } catch {
      toast.error('Invalid flow JSON file');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            No-Code WhatsApp Visual Flow Builder
          </h1>
          <p className="text-xs text-slate-500">
            Drag & connect triggers, WhatsApp actions, and logic branches across {visualFlows.length} automation workflows.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            value={newFlowName}
            onChange={(e) => setNewFlowName(e.target.value)}
            placeholder="New workflow name..."
            className="px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
          />
          <button
            type="button"
            onClick={() => {
              if (!newFlowName.trim()) return;
              const created = createVisualFlow({
                name: newFlowName.trim(),
                description: 'Custom visual WhatsApp automation flow',
                category: 'Custom',
                triggerKeyword: 'voltora',
              });
              setNewFlowName('');
              switchFlow(created);
              toast.success(`Created flow "${created.name}"`);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-dark text-white font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> New Flow
          </button>
        </div>
      </div>

      {/* Flow Selector + Canvas Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeFlow?.id || ''}
            onChange={(e) => {
              const target = visualFlows.find((f) => f.id === e.target.value);
              if (target) switchFlow(target);
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900"
          >
            {visualFlows.map((fl) => (
              <option key={fl.id} value={fl.id}>
                {fl.name} ({fl.nodes.length} nodes · Runs: {fl.executionCount})
              </option>
            ))}
          </select>
          <label>Trigger keyword <input className="border p-2 rounded-lg" value={keyword} onChange={e=>setKeyword(e.target.value)}/></label>
          {activeFlow && <label><input type="checkbox" checked={activeFlow.isActive} onChange={e=>saveVisualFlow({...activeFlow,isActive:e.target.checked})}/> Active</label>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-semibold">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={() => {
              const prev = history[history.length - 1];
              if (!prev) return;
              setRedoStack((r) => [...r, { nodes, edges }]);
              setHistory((h) => h.slice(0, -1));
              setNodes(prev.nodes);
              setEdges(prev.edges);
            }}
            className="p-2 rounded-lg border border-slate-200 disabled:opacity-40"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={() => {
              const next = redoStack[redoStack.length - 1];
              if (!next) return;
              setHistory((h) => [...h, { nodes, edges }]);
              setRedoStack((r) => r.slice(0, -1));
              setNodes(next.nodes);
              setEdges(next.edges);
            }}
            className="p-2 rounded-lg border border-slate-200 disabled:opacity-40"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleAutoLayout}
            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            Auto-Layout
          </button>
          <button
            type="button"
            onClick={handleValidateBranches}
            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            Validate
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
            title="Export JSON"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <label
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
            title="Import JSON"
          >
            <Upload className="w-3.5 h-3.5" />
            <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleRunTest}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <Play className="w-3.5 h-3.5" /> Test Flow
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-brand-dark text-white hover:bg-slate-800"
          >
            <Save className="w-3.5 h-3.5" /> Save Flow
          </button>
        </div>
      </div>

      {/* 3-Pane Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Node Palette (18 Node Types) */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-3.5 overflow-y-auto h-[580px] space-y-4 text-xs">
          {PALETTE_GROUPS.map((grp) => (
            <div key={grp.group} className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {grp.group}
              </div>
              <div className="space-y-1">
                {grp.items.map((item) => (
                  <button
                    key={item.nodeType}
                    type="button"
                    onClick={() => addNodeFromPalette(item)}
                    className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-brand-500 hover:bg-brand-50/40 flex items-center justify-between"
                  >
                    <span className="font-semibold text-slate-800">{item.label}</span>
                    <Plus className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </aside>

        {/* Center Interactive React Flow Canvas */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden h-[580px]">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            fitView
          >
            <Background />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </div>

        {/* Right Node Inspector & Execution Logs */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 overflow-y-auto h-[580px] space-y-4 text-xs">
          <div className="font-bold text-slate-900 text-sm">Node Inspector</div>
          {selectedNode ? (
            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Node Label</label>
                <input
                  value={String(selectedNode.data.label || '')}
                  onChange={(e) =>
                    setNodes((nds) =>
                      nds.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, data: { ...n.data, label: e.target.value } }
                          : n
                      )
                    )
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Summary</label>
                <input
                  value={String(selectedNode.data.configSummary || '')}
                  onChange={(e) =>
                    setNodes((nds) =>
                      nds.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, data: { ...n.data, configSummary: e.target.value } }
                          : n
                      )
                    )
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Message / Expression / API
                </label>
                <textarea
                  rows={3}
                  value={String(
                    selectedNode.data.messageBody ??
                      selectedNode.data.conditionExpr ??
                      selectedNode.data.apiEndpoint ??
                      ''
                  )}
                  onChange={(e) =>
                    setNodes((nds) =>
                      nds.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, data: { ...n.data, messageBody: e.target.value } }
                          : n
                      )
                    )
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-lg"
                />
              </div>
              <p className="text-slate-500">Separate button labels with |. For a condition, enter a phrase to match. Connect the yes branch first and no branch second. Delays use seconds.</p>
              {edges.filter(e=>e.source===selectedNode.id).map(edge=><label className="block" key={edge.id}>Branch to {nodes.find(n=>n.id===edge.target)?.data.label}
                <input className="block border rounded-lg p-2 w-full" placeholder="yes / no or response" value={String(edge.label||'')} onChange={e=>setEdges(old=>old.map(x=>x.id===edge.id?{...x,label:e.target.value}:x))}/>
              </label>)}
              <button
                type="button"
                onClick={() => {
                  pushHistorySnapshot();
                  setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
                  setEdges((eds) =>
                    eds.filter((ed) => ed.source !== selectedNode.id && ed.target !== selectedNode.id)
                  );
                  setSelectedNodeId(null);
                  toast.info('Removed node from canvas');
                }}
                className="w-full py-2 rounded-lg border border-rose-200 text-rose-700 font-semibold hover:bg-rose-50 inline-flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove Node
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-500">
              Click any node on the canvas to configure its copy, condition, or routing properties.
            </div>
          )}

          {testExecutionLogs.length > 0 && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="font-bold text-slate-900">Simulated Run Log</div>
              <div className="space-y-1.5 text-[11px] font-mono text-slate-700">
                {testExecutionLogs.map((line, i) => (
                  <div key={i} className="p-2 rounded bg-emerald-50 border border-emerald-200">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
