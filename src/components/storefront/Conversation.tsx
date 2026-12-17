import { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useEcosystemStore as eco } from '@/src/stores/useEcosystemStore';
import { useOperationsStore as ops } from '@/src/stores/useOperationsStore';
import { useCatalogueStore } from '@/src/stores/useCatalogueStore';
import { useAuthStore } from '@/src/stores/useAuthStore';
import { configureProduct, quoteShipping, today } from '@/src/utils/commerce';
import { formatINR } from '@/src/utils/formatters';
import { normalizePhone, recordCampaign } from '@/src/services/messaging';
import type { WhatsAppPaymentLink } from '@/src/types/ecosystem';

const field = 'min-w-0 w-full bg-white border border-slate-300 rounded-lg px-2 py-2';
const button = 'rounded-lg bg-emerald-700 text-white px-3 py-2 font-bold disabled:opacity-50';
const chip = 'rounded-lg bg-white border border-emerald-200 text-emerald-800 px-2 py-1.5 font-semibold';

function Payment({ link }: { link: WhatsAppPaymentLink }) {
  const [method, choose] = useState(link.supportedMethods[0]);
  const expired = link.expiresAt.slice(0, 10) < today();
  const pay = eco((s) => s.simulatePaymentStatus);
  return (
    <div className="space-y-2 bg-white rounded-xl p-3 border text-xs">
      <p className="font-bold">
        {link.orderNumber || link.linkCode} · {formatINR(link.amount)}
      </p>
      <p>{link.description}</p>
      {['pending', 'failed'].includes(link.status) && !expired ? (
        <>
          <select
            aria-label="Payment method"
            className={field}
            value={method}
            onChange={(e) => choose(e.target.value)}
          >
            {link.supportedMethods.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <p>Simulation only. No funds will move.</p>
          <button className={button} onClick={() => pay(link.id, 'paid')}>
            {link.status === 'failed' ? 'Retry' : 'Pay'} with {method}
          </button>
          <button className="p-2 text-red-700" onClick={() => pay(link.id, 'failed')}>
            Simulate failure
          </button>
        </>
      ) : (
        <p className="font-bold uppercase">
          {expired && link.status === 'pending' ? 'Expired' : link.status} {link.transactionRef}
        </p>
      )}
    </div>
  );
}
export function DemoPayment() {
  const { code } = useParams();
  const link = eco((s) => s.paymentLinks.find((l) => l.linkCode === code));
  return (
    <div className="max-w-md mx-auto p-6 my-8 space-y-4">
      <h1 className="text-xl font-bold">Bombay Batteries · Demo payment</h1>
      {link ? (
        <Payment link={link} />
      ) : (
        <p>Link unavailable. Open this demo in the browser where the order was created.</p>
      )}
      <Link to="/account/orders" className="block text-brand-700">
        My orders →
      </Link>
    </div>
  );
}

type Line = { id: string; option: string; quantity: number };
export function Conversation({ id, exit, startAt }: { id: string; exit: () => void; startAt: number }) {
  const s = eco();
  const c = s.conversations.find((v) => v.id === id);
  const profile = useAuthStore((s) => s.customerProfile);
  const products = useCatalogueStore((s) => s.products).filter(
    (p) => p.status === 'published' && p.stock > 0
  );
  const [text, setText] = useState('');
  const [search, filter] = useState('');
  const [mode, view] = useState<'chat' | 'shop' | 'cart'>('chat');
  const [cart, setCart] = useState<Line[]>([]);
  const [options, setOptions] = useState<Record<string, string>>({});
  const [campaign, attribute] = useState<string>();
  const [city, setCity] = useState(profile.city || '');
  const [pin, setPin] = useState(profile.addresses[0]?.pincode || '');
  const [address, setAddress] = useState(profile.addresses[0]?.line1 || '');
  const messages = s.waMessages.slice(startAt).filter((m) => m.conversationId === id);
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mode === 'chat' && scroll.current) {
      scroll.current.scrollTop = scroll.current.scrollHeight;
      if (c)
        for (const m of messages)
          if (m.campaignId && m.status !== 'read') recordCampaign(m.campaignId, c.phone, 'read');
    }
  }, [messages.length, mode, id]);
  if (!c) return <button onClick={exit}>Return to chat</button>;
  const send = (value: string) => {
    if (!value.trim()) return;
    s.simulateIncomingCustomerMessage(id, value);
    if (/shop batteries|view solar|catalog/i.test(value)) view('shop');
    setText('');
  };
  const cards = (ids?: string[], campaignId?: string) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2 py-2">
      {products
        .filter((p) =>
          ids ? ids.includes(p.id) : (p.name + ' ' + p.sku).toLowerCase().includes(search.toLowerCase())
        )
        .map((base) => {
          const product = configureProduct(base, options[base.id]);
          return (
            <div
              key={base.id}
              className="flex min-w-0 flex-col justify-between gap-2 bg-white p-3 border rounded-xl"
            >
              <strong>{product.name}</strong>
              {!!base.options?.length && (
                <select
                  aria-label="Configuration"
                  className={field}
                  value={options[base.id] || ''}
                  onChange={(e) => setOptions({ ...options, [base.id]: e.target.value })}
                >
                  <option value="">Standard</option>
                  {base.options.map((o) => (
                    <option key={o.label}>{o.label}</option>
                  ))}
                </select>
              )}
              <button
                className={button}
                onClick={() => {
                  if (campaignId) {
                    attribute(campaignId);
                    recordCampaign(campaignId, c.phone, 'clicked');
                  }
                  const option = product.selectedOption || '';
                  const line = cart.find((l) => l.id === base.id && l.option === option);
                  if (cart.filter((x) => x.id === base.id).reduce((n, l) => n + l.quantity, 0) >= base.stock)
                    return toast.error('Stock limit reached');
                  setCart(
                    line
                      ? cart.map((l) => (l === line ? { ...l, quantity: l.quantity + 1 } : l))
                      : [...cart, { id: base.id, quantity: 1, option }]
                  );
                }}
              >
                + Add · {formatINR(product.sellingPrice)}
              </button>
            </div>
          );
        })}
    </div>
  );
  const items = cart.flatMap((l) => {
    const base = products.find((p) => p.id === l.id);
    if (!base) return [];
    const p = configureProduct(base, l.option);
    return [
      {
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        brandName: p.brandName,
        unitPrice: p.sellingPrice,
        quantity: l.quantity,
        lineTotal: p.sellingPrice * l.quantity,
        exchangeDiscountPerUnit: 0,
        withExchange: false,
        includeInstallation: false,
        installationCharge: 0,
      },
    ];
  });
  const subtotal = items.reduce((n, i) => n + i.lineTotal, 0);
  const quote = quoteShipping(city, subtotal, s.deliveryZones, ops.getState().serviceCities);
  const amount = subtotal + quote.standard;
  const checkout = () => {
    if (!quote.available || !/^\d{6}$/.test(pin) || address.trim().length < 5)
      return toast.error('Check address, service city and pincode');
    if (
      items.length !== cart.length ||
      cart.some(
        (l) =>
          cart.filter((x) => x.id === l.id).reduce((n, x) => n + x.quantity, 0) >
          products.find((p) => p.id === l.id)!.stock
      )
    )
      return toast.error('Check stock before ordering.');
    const phone = normalizePhone(c.phone);
    const customer = ops
      .getState()
      .upsertCustomerFromOrder({
        name: c.customerName,
        phone,
        city,
        state: '',
        email: phone === profile.phone ? profile.email : '',
        orderAmount: amount,
        whatsappOptIn: c.optIn,
      });
    const order = ops.getState().placeOrder({
      source: 'whatsapp',
      customerId: customer.id,
      customerName: c.customerName,
      customerEmail: customer.email,
      customerPhone: phone,
      items,
      shippingAddress: { line1: address, city, pincode: pin, state: customer.state, addressType: 'Home' },
      deliveryMethod: 'standard',
      paymentMethod: 'upi',
      paymentStatus: 'pending',
      orderStatus: 'placed',
      installationStatus: 'not_requested',
      exchangeStatus: 'none',
      subtotal,
      exchangeDiscountTotal: 0,
      couponDiscount: 0,
      deliveryCharges: quote.standard,
      installationCharges: 0,
      gstAmount: items.reduce((n, item) => {
        const rate = products.find((p) => p.id === item.productId)!.gstPercentage;
        return n + Math.round((item.lineTotal * rate) / (100 + rate));
      }, 0),
      totalAmount: amount,
      campaignId: campaign,
    });
    s.createPaymentLink({
      customerName: c.customerName,
      customerPhone: phone,
      customerId: customer.id,
      amount,
      description: items.map((i) => i.productName + ' × ' + i.quantity).join(', '),
      orderNumber: order.orderNumber,
      expiresAt: today(2),
      sendViaWhatsapp: true,
      wabaId: c.wabaId,
    });
    sessionStorage.setItem('lastOrder', order.orderNumber);
    setCart([]);
    attribute(undefined);
    view('chat');
  };
  return (
    <div className="bg-slate-50 text-xs text-slate-800">
      <div className="flex p-2 gap-1 flex-wrap">
        <button className={chip} onClick={() => view('chat')}>
          Chat
        </button>
        <button className={chip} onClick={() => view('shop')}>
          Shop
        </button>
        <button className={chip} onClick={() => view('cart')}>
          Cart ({cart.reduce((n, l) => n + l.quantity, 0)})
        </button>
        <button className="ml-auto text-brand-700" onClick={exit}>
          End chat
        </button>
      </div>
      <div ref={scroll} className="max-h-[min(430px,calc(100dvh-19rem))] overflow-y-auto px-3 py-2 space-y-3">
        {mode === 'chat' &&
          messages.map((m) => {
            const link = s.paymentLinks.find((l) => l.id === m.paymentLinkId);
            return (
              <div
                key={m.id}
                className={
                  'p-2.5 rounded-xl space-y-2 break-words ' +
                  (m.direction === 'inbound' ? 'bg-emerald-100 ml-8' : 'bg-white mr-3')
                }
              >
                <strong className="text-emerald-800">{m.senderName}</strong>
                <p>{m.body}</p>
                {link && <Payment link={link} />}
                {!!m.productIds?.length && cards(m.productIds, m.campaignId)}
                <div className="flex gap-1 flex-wrap">
                  {m.choices?.map((v) => (
                    <button
                      className={chip}
                      key={v}
                      onClick={() => {
                        if (m.campaignId) {
                          recordCampaign(m.campaignId, c.phone, 'clicked');
                          attribute(m.campaignId);
                        }
                        send(v);
                      }}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        {mode === 'shop' && (
          <>
            <input
              value={search}
              onChange={(e) => filter(e.target.value)}
              className={field}
              placeholder="Search name or SKU"
            />
            {cards()}
            <p>Swipe to browse models. Prices include GST.</p>
          </>
        )}
        {mode === 'cart' &&
          (cart.length ? (
            <>
              <h3 className="font-bold">WhatsApp order · doorstep delivery</h3>
              {cart.map((l, i) => (
                <div className="flex gap-2 items-center" key={i}>
                  <span className="flex-1">
                    {items[i]?.productName || 'Unavailable'} × {l.quantity}
                  </span>
                  <button
                    className={chip}
                    onClick={() =>
                      setCart(
                        cart
                          .map((x) => (x === l ? { ...x, quantity: x.quantity - 1 } : x))
                          .filter((x) => x.quantity)
                      )
                    }
                  >
                    −1
                  </button>
                </div>
              ))}
              <input
                className={field}
                value={address}
                placeholder="Street address"
                onChange={(e) => setAddress(e.target.value)}
              />
              <input
                className={field}
                value={city}
                placeholder="City"
                onChange={(e) => setCity(e.target.value)}
              />
              <input
                className={field}
                value={pin}
                placeholder="Pincode"
                onChange={(e) => setPin(e.target.value)}
              />
              <p>{quote.available ? 'Delivery ' + formatINR(quote.standard) : 'Enter a serviceable city'}</p>
              <button className={button} onClick={checkout}>
                Place order · {formatINR(amount)}
              </button>
            </>
          ) : (
            <p>Your chat cart is empty.</p>
          ))}
      </div>
      {mode === 'chat' && (
        <form
          className="flex gap-2 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Reply or type menu"
            className={field}
          />
          <button className={button}>Send</button>
        </form>
      )}
    </div>
  );
}
