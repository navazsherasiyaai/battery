import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useOperationsStore as ops } from '@/src/stores/useOperationsStore';
import { useEcosystemStore as eco } from '@/src/stores/useEcosystemStore';
import { usePermissions } from '@/src/rbac/hooks';
import { today } from '@/src/utils/commerce';
import { generateId, slugify } from '@/src/utils/formatters';
import type { FAQItem } from '@/src/types';

const control = 'mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm';
const panel = 'rounded-2xl border bg-white p-5 text-xs space-y-4';
function Field({
  name,
  label,
  value = '',
  type = 'text',
}: {
  name: string;
  label: string;
  value?: string | number;
  type?: string;
}) {
  return (
    <label className="block font-semibold">
      {label}
      {type === 'area' ? (
        <textarea name={name} rows={4} defaultValue={value} required className={control} />
      ) : (
        <input
          name={name}
          type={type}
          min={0}
          defaultValue={value}
          required
          pattern={type === 'text' ? '.*\\S.*' : undefined}
          className={control}
        />
      )}
    </label>
  );
}
function read(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  return (name: string) => String(form.get(name) ?? '').trim();
}
function Save({ label = 'Publish' }: { label?: string }) {
  return (
    <button type="submit" className="px-4 py-2.5 rounded-lg text-white font-bold bg-slate-900">
      {label}
    </button>
  );
}
function choose(
  items: { id: string; label: string }[],
  id: string,
  select: (id: string) => void,
  label: string
) {
  return (
    <select aria-label={label} value={id} onChange={(e) => select(e.target.value)} className={control}>
      <option value="">+ New {label}</option>
      {items.map((i) => (
        <option key={i.id} value={i.id}>
          {i.label}
        </option>
      ))}
    </select>
  );
}
export function ContentEditor() {
  const { blogs, faqs, homepage } = ops();
  const { hasAnyPermission: can } = usePermissions();
  const [blogId, selectBlog] = useState('');
  const [faqId, selectFAQ] = useState('');
  const blog = blogs.find((b) => b.id === blogId);
  const faq = faqs.find((f) => f.id === faqId);
  return (
    <div className="grid lg:grid-cols-3 gap-4 [&>form]:min-w-0">
      {can(['content.edit', 'content.publish']) && (
        <form
          className={panel}
          onSubmit={(e) => {
            const get = read(e);
            ops.setState({
              homepage: { headline: get('headline'), description: get('description'), action: get('action') },
            });
            toast.success('Homepage published');
          }}
        >
          <h2 className="font-bold text-base">Homepage</h2>
          <Field label="Headline" name="headline" value={homepage?.headline ?? 'Power You Can Trust.'} />
          <Field
            label="Introduction"
            type="area"
            name="description"
            value={
              homepage?.description ??
              'Genuine batteries for your car, bike and home, with doorstep installation and instant old battery exchange.'
            }
          />
          <Field label="Shop button" name="action" value={homepage?.action ?? 'Shop Batteries'} />
          <Save />
        </form>
      )}
      {can(['content.edit', 'content.blogs.edit', 'content.create', 'content.blogs.create']) && (
        <form
          key={'b' + blogId}
          className={panel}
          onSubmit={(e) => {
            const get = read(e);
            const title = get('title'),
              content = get('content').split(/\n+/).filter(Boolean);
            if (!content.length) return toast.error('Enter guide content.');
            const id = blogId || generateId('blog');
            const item = {
              id,
              title,
              content,
              category: get('category'),
              slug: blog?.slug || slugify(title) + '-' + id,
              author: blog?.author ?? 'Bombay Batteries',
              publishedAt: today(),
              readTime: Math.ceil(get('content').split(/\s+/).length / 200) + ' min',
              tags: blog?.tags ?? [],
              excerpt: content[0].slice(0, 160),
            };
            ops.setState({ blogs: [item, ...blogs.filter((b) => b.id !== id)] });
            selectBlog(id);
            toast.success('Guide published');
          }}
        >
          <h2 className="font-bold text-base">Care guides</h2>
          {choose(
            blogs.map((b) => ({ id: b.id, label: b.title })),
            blogId,
            selectBlog,
            'guide'
          )}
          <Field label="Title" name="title" value={blog?.title} />
          <Field label="Category" name="category" value={blog?.category} />
          <Field
            label="Article · one paragraph per line"
            type="area"
            name="content"
            value={blog?.content.join('\n')}
          />
          {can(
            blog ? ['content.edit', 'content.blogs.edit'] : ['content.create', 'content.blogs.create']
          ) && (
            <>
              <Save />
              {blog && (
                <button
                  type="button"
                  className="ml-4 text-red-700"
                  onClick={() => {
                    if (confirm('Remove this guide?')) {
                      ops.setState({ blogs: blogs.filter((b) => b.id !== blogId) });
                      selectBlog('');
                    }
                  }}
                >
                  Remove
                </button>
              )}
            </>
          )}
        </form>
      )}
      {can(['content.edit', 'content.faqs.edit', 'content.create', 'content.faqs.create']) && (
        <form
          key={'f' + faqId}
          className={panel}
          onSubmit={(e) => {
            const get = read(e);
            const item = {
              id: faqId || generateId('faq'),
              question: get('question'),
              answer: get('answer'),
              category: get('category') as FAQItem['category'],
            };
            if (!item.answer) return toast.error('Enter an answer.');
            ops.setState({ faqs: [item, ...faqs.filter((f) => f.id !== faqId)] });
            selectFAQ(item.id);
            toast.success('FAQ published');
          }}
        >
          <h2 className="font-bold text-base">Frequently asked questions</h2>
          {choose(
            faqs.map((f) => ({ id: f.id, label: f.question })),
            faqId,
            selectFAQ,
            'FAQ'
          )}
          <Field label="Question" name="question" value={faq?.question} />
          <label className="block">
            Category
            <select name="category" defaultValue={faq?.category} className={control}>
              {[
                'Delivery',
                'Warranty',
                'Installation',
                'Payments',
                'Exchange',
                'Returns',
                'Compatibility',
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <Field label="Answer" name="answer" type="area" value={faq?.answer} />
          {can(faq ? ['content.edit', 'content.faqs.edit'] : ['content.create', 'content.faqs.create']) && (
            <>
              <Save />
              {faq && (
                <button
                  type="button"
                  className="ml-4 text-red-700"
                  onClick={() => {
                    if (confirm('Remove this FAQ?')) {
                      ops.setState({ faqs: faqs.filter((f) => f.id !== faqId) });
                      selectFAQ('');
                    }
                  }}
                >
                  Remove
                </button>
              )}
            </>
          )}
        </form>
      )}
    </div>
  );
}

const list = (v: string) =>
  v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
export function LogisticsEditor() {
  const { deliveryZones: zones, pickupLocations: hubs } = eco();
  const { hasPermission: can } = usePermissions();
  const [zoneId, setZone] = useState('');
  const [hubId, setHub] = useState('');
  const z = zones.find((item) => item.id === zoneId);
  const h = hubs.find((item) => item.id === hubId);
  if (!can('delivery.edit') && !can('delivery.create')) return null;
  return (
    <details className={panel}>
      <summary className="cursor-pointer text-brand-700 font-bold text-sm">
        Manage delivery pricing & pickup locations
      </summary>
      <div className="grid md:grid-cols-2 gap-6">
        <form
          className="space-y-3 min-w-0"
          key={'z' + zoneId}
          onSubmit={(e) => {
            const get = read(e);
            const zone = {
              id: zoneId || generateId('zone'),
              zoneName: get('name'),
              cities: list(get('cities')),
              pincodesSample: z?.pincodesSample ?? '',
              standardFee: +get('standard'),
              expressFee: +get('express'),
              freeAbove: +get('free'),
              etaHours: get('eta'),
              isActive: z?.isActive ?? true,
            };
            if (!zone.cities.length || !can(z ? 'delivery.edit' : 'delivery.create'))
              return toast.error('Check cities and permissions.');
            eco.setState({ deliveryZones: [zone, ...zones.filter((x) => x.id !== zone.id)] });
            setZone(zone.id);
            toast.success('Delivery rates saved');
          }}
        >
          {choose(
            zones.map((i) => ({ id: i.id, label: i.zoneName })),
            zoneId,
            setZone,
            'zone'
          )}
          <Field name="name" label="Zone name" value={z?.zoneName} />
          <Field
            name="cities"
            label="Cities, comma separated · most recently saved zone wins"
            value={z?.cities.join(', ')}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field type="number" name="standard" label="Standard ₹" value={z?.standardFee} />
            <Field type="number" name="express" label="Express ₹" value={z?.expressFee} />
            <Field type="number" name="free" label="Free above ₹ · 0 disables" value={z?.freeAbove} />
            <Field name="eta" label="ETA" value={z?.etaHours} />
          </div>
          <Save label="Save zone" />
        </form>
        <form
          key={'h' + hubId}
          className="space-y-3 min-w-0"
          onSubmit={(e) => {
            const get = read(e);
            const hub = {
              id: hubId || generateId('hub'),
              hubName: get('name'),
              city: get('city'),
              address: get('address'),
              phone: get('phone'),
              slots: list(get('slots')),
              isActive: get('active') === 'on',
            };
            if (!hub.slots.length || !can(h ? 'delivery.edit' : 'delivery.create'))
              return toast.error('Check time slots and permissions.');
            eco.setState({ pickupLocations: [hub, ...hubs.filter((x) => x.id !== hub.id)] });
            setHub(hub.id);
            toast.success('Pickup location saved');
          }}
        >
          {choose(
            hubs.map((i) => ({ id: i.id, label: i.hubName })),
            hubId,
            setHub,
            'pickup location'
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field name="name" label="Hub name" value={h?.hubName} />
            <Field name="city" label="City" value={h?.city} />
            <Field name="phone" label="Contact" value={h?.phone} />
            <Field name="address" label="Pickup address" value={h?.address} />
          </div>
          <Field name="slots" label="Time slots, comma separated" value={h?.slots.join(', ')} />
          <label className="block">
            <input type="checkbox" name="active" defaultChecked={h?.isActive ?? true} /> Accept pickups
          </label>
          <Save label="Save pickup hub" />
        </form>
      </div>
    </details>
  );
}
