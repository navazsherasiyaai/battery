import React, { useState } from 'react';
import { Conversation } from './Conversation';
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
  const [chat,setChat]=useState('');
  const [startAt,setStartAt]=useState(0);
  const sender = useEcosystemStore(s=>s.wabaAccounts.find(w=>w.isDefault));
  React.useEffect(()=>{
    setChat(''); setName(customerProfile.name); setPhone(customerProfile.phone);
  },[customerProfile.id,sender?.id]);
  React.useEffect(()=>{
    if(!widgetConfig.enabled||!widgetConfig.autoOpenAfterSec)return;
    const timer=setTimeout(()=>setOpen(true),widgetConfig.autoOpenAfterSec*1000);
    return ()=>clearTimeout(timer);
  },[widgetConfig.enabled,widgetConfig.autoOpenAfterSec]);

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
    if(sender?.status!=='connected')return toast.error('The selected WhatsApp number is offline.');
    const state=useEcosystemStore.getState();
    const own=useAuthStore.getState().isCustomerAuthenticated && (phone===customerProfile.phone||phone===customerProfile.whatsappNumber);
    setStartAt(own?0:state.waMessages.length);
    const conv = submitWidgetInquiry({
      name: name.trim(),
      phone: phone.trim(),
      topic,
      message: message.trim(),
    });
    setChat(conv.id);
    setMessage('');
  };

  return (
    <div className={`chat-widget fixed z-40 ${posClass}`} data-position={widgetConfig.position}>
      {open ? (
        <div className="w-[min(390px,calc(100vw-2rem))] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-auto max-h-[calc(100dvh-6rem)]">
          <div className="bg-brand-dark text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-brand-lime text-brand-dark flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">Bombay Batteries WhatsApp Desk</div>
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

          {chat ? <Conversation id={chat} startAt={startAt} exit={()=>setChat('')}/> : <div className="p-4 space-y-3 max-h-[calc(100dvh-10rem)] overflow-y-auto">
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
                        ? 'bg-brand-dark text-white border-brand-dark'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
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
          </div>}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title={widgetConfig.buttonLabel} aria-label={widgetConfig.buttonLabel} className="chat-launcher inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg text-xs font-bold transition-transform hover:-translate-y-0.5"
        >
          <svg width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true"><path d="M4.1 17.5 2.7 22l4.8-1.3a9.6 9.6 0 1 0-3.4-3.2Z"/><path fill="currentColor" stroke="none" d="M8 6.8c-.5 0-1.6 1.1-1.6 2.5 0 2.8 4.6 8.1 8.4 8.1 1.4 0 2.8-1.1 2.8-2.5 0-.3-2.5-1.6-2.9-1.6-.3 0-1.1 1.4-1.5 1.4-.9 0-3.8-2.4-3.8-3.4 0-.4 1-1.1 1-1.5 0-.3-1-2.9-1.3-3Z"/></svg>
        </button>
      )}
    </div>
  );
};
