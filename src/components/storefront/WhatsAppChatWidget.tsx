import React, { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';
import { useAuthStore } from '@/src/stores/useAuthStore';

const QUICK_TOPICS = [
  'Product Inquiry',
  'Order Tracking',
  'Installation Inquiry',
  'Custom Order Inquiry',
  'Talk to Human',
] as const;

export const WhatsAppChatWidget: React.FC = () => {
  const widgetConfig = useEcosystemStore((s) => s.widgetConfig);
  const submitWidgetInquiry = useEcosystemStore((s) => s.submitWidgetInquiry);
  const customerProfile = useAuthStore((s) => s.customerProfile);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState(customerProfile.name);
  const [phone, setPhone] = useState(customerProfile.phone);
  const [topic, setTopic] = useState<string>('Product Inquiry');
  const [message, setMessage] = useState('');
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  if (!widgetConfig.enabled) return null;

  const posClass =
    widgetConfig.position === 'bottom-left'
      ? 'left-4 sm:left-6 bottom-16 lg:bottom-6'
      : 'right-4 sm:right-6 bottom-16 lg:bottom-6';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.trim().length < 10 || !message.trim()) {
      toast.error('Please enter your name, 10-digit WhatsApp number, and inquiry message.');
      return;
    }
    const conv = submitWidgetInquiry({
      name: name.trim(),
      phone: phone.trim(),
      topic,
      message: message.trim(),
    });
    setSentNotice(
      `Inquiry logged to Shared WhatsApp Inbox (${conv.assignedAgentName || 'Agent Queue'}).`
    );
    setMessage('');
    toast.success('Inquiry synced to Admin WhatsApp Inbox (Demo)!');
  };

  return (
    <div className={`fixed z-40 ${posClass}`}>
      {open ? (
        <div className="w-[330px] sm:w-[360px] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-[#0B1220] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#B9F227] text-[#0B1220] flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">Voltora WhatsApp Desk</div>
                <div className="text-[11px] text-slate-300 truncate">
                  {widgetConfig.supportPhoneDisplay} · Demo Chat
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp widget"
              className="p-1 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-[70vh] overflow-y-auto">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 leading-relaxed">
              {widgetConfig.greetingText}
            </div>

            {widgetConfig.showQuickActions && (
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                      topic === t
                        ? 'bg-[#0B1220] text-white border-[#0B1220]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}

            {sentNotice && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800">
                {sentNotice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-2.5 text-xs">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                type="tel"
                required
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="10-Digit WhatsApp Number"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Write your ${topic.toLowerCase()} message...`}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Start WhatsApp Chat (Demo)
              </button>
            </form>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg text-xs font-bold transition-transform hover:-translate-y-0.5"
        >
          <MessageSquare className="w-4 h-4" />
          <span>{widgetConfig.buttonLabel}</span>
        </button>
      )}
    </div>
  );
};
