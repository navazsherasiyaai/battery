import { useState } from 'react';
import { useEcosystemStore } from '@/src/stores/useEcosystemStore';

export function usePickup(city: string) {
  const hubs = useEcosystemStore((s) => s.pickupLocations).filter((h) => h.isActive);
  const [hubId, setHub] = useState('');
  const [chosenSlot, setSlot] = useState('');
  const hub = hubs.find((h) => h.id === hubId) || hubs.find((h) => h.city === city) || hubs[0];
  const slot = hub?.slots.includes(chosenSlot) ? chosenSlot : hub?.slots[0];
  return { hubs, hub, slot, setHub, setSlot, description: hub && hub.hubName + ' · ' + hub.address };
}

export function PickupFields({ pickup: p }: { pickup: ReturnType<typeof usePickup> }) {
  if (!p.hub) return <p className="text-red-600">No active pickup hubs. Choose delivery.</p>;
  return (
    <div className="rounded-xl border bg-brand-50 p-4 grid gap-3 sm:grid-cols-2 text-xs">
      <label>
        Pickup hub
        <select
          value={p.hub.id}
          onChange={(e) => p.setHub(e.target.value)}
          className="block bg-white mt-1 w-full p-2 border rounded-lg"
        >
          {p.hubs.map((h) => (
            <option key={h.id} value={h.id}>
              {h.city} · {h.hubName}
            </option>
          ))}
        </select>
      </label>
      <label>
        Collection time
        <select
          value={p.slot}
          onChange={(e) => p.setSlot(e.target.value)}
          className="block bg-white mt-1 w-full p-2 border rounded-lg"
        >
          {p.hub.slots.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <p className="sm:col-span-2">
        {p.hub.address} · {p.hub.phone}
      </p>
    </div>
  );
}
