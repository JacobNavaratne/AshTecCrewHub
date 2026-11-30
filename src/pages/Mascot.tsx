import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import { MASCOT } from '../lib/mascot';
import { useAppSettings } from '../lib/appSettings';
import { useCatHidden } from '../lib/uiPrefs';
import { playSfx } from '../lib/sfx';
import { useCatWardrobe, setWardrobe } from '../lib/catWardrobe';
import CatWithCostume from '../components/CatCostume';
import { adminGetData, adminGrantCatCoins, buyCatCostume, equipCatCostume } from '#api';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Switch } from '@project/components/ui/switch';
import { Cat, Coins, MessageCircle, Sparkles, Gift, Lock } from 'lucide-react';
import { useMe } from '../lib/me';

/**
 * The crew mascot's page (Batch 8): who Tabby is, and why there is a cat in the
 * lighting box. Also where you turn the floating cat on or off and ask it to say
 * something.
 */
export default function Mascot() {
  const reduceMotion = useReducedMotion();
  const [hidden, setHidden] = useCatHidden();
  const { catName } = useAppSettings();
  const [line, setLine] = useState(MASCOT.line());
  /** Tickets 10017d4f / d46defd1: the shop, the coins and what the cat is wearing. */
  const { shop, equipped } = useCatWardrobe();
  const [busy, setBusy] = useState<string | null>(null);

  /**
   * Ticket 32a4a816: admins can hand coins over by hand, for the helpful things
   * the hub does not record (carrying the flight case, staying to strike).
   */
  const { me } = useMe();
  const [members, setMembers] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [giftTo, setGiftTo] = useState('');
  const [giftAmount, setGiftAmount] = useState('5');
  const [giftNote, setGiftNote] = useState('');
  const [gifting, setGifting] = useState(false);

  useEffect(() => {
    if (!me?.isAdmin) return;
    adminGetData({})
      .then((d) => {
        const list = (d.members ?? []) as unknown as { id: string; firstName?: string; lastName?: string }[];
        setMembers(
          list
            .filter((m) => !(m as { isStaff?: boolean }).isStaff)
            .map((m) => ({ id: m.id, firstName: m.firstName ?? '', lastName: m.lastName ?? '' }))
            .sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)),
        );
      })
      .catch(() => undefined);
  }, [me?.isAdmin]);

  async function giveCoins() {
    if (!giftTo) return toast.error('Pick who the coins are for.');
    const amount = Number(giftAmount);
    if (!Number.isFinite(amount) || amount === 0) return toast.error('Pick a whole number of coins.');
    setGifting(true);
    try {
      const next = await adminGrantCatCoins({
        memberId: giftTo,
        amount: Math.trunc(amount),
        note: giftNote.trim() || undefined,
      });
      toast.success(
        amount > 0 ? `${Math.trunc(amount)} coins given` : `${Math.abs(Math.trunc(amount))} coins taken back`,
        { description: `${next.gift} given by hand in total. ${giftNote.trim() || ''}`.trim() },
      );
      setGiftNote('');
      playSfx('pop');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setGifting(false);
    }
  }

  async function buy(id: string, name: string, price: number) {
    setBusy(id);
    try {
      const next = await buyCatCostume({ id });
      if (shop) setWardrobe({ ...shop, equipped: next.equipped, coins: next.coins, owned: next.owned });
      toast.success(`${name} is on the cat`, { description: `${price} coins spent. Help out to earn them back.` });
      playSfx('pop');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function wear(id: string) {
    setBusy(id || 'off');
    try {
      const next = await equipCatCostume({ id });
      if (shop) setWardrobe({ ...shop, equipped: next.equipped, coins: next.coins });
      toast.success(id ? 'Costume on' : 'Costume off');
      playSfx('pop');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 hc-stagger">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl border bg-card p-8 text-center">
        <div className="pointer-events-none absolute inset-0 opacity-70" style={{ background: 'radial-gradient(600px 240px at 50% -10%, rgba(236,55,80,0.18), transparent 70%)' }} />
        <div className="relative">
          <motion.div
            className="mx-auto w-fit drop-shadow-xl"
            animate={reduceMotion ? undefined : { y: [0, -6, 0], rotate: [-2, 2, -2] }}
            transition={{ repeat: reduceMotion ? 0 : Infinity, duration: 4.5, ease: 'easeInOut' }}
          >
            <CatWithCostume equipped={equipped} box={128} alt={catName} />
          </motion.div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight">{catName}</h1>
          <p className="mt-1 text-sm font-medium uppercase tracking-wider text-primary-text">{MASCOT.role}</p>
          <p className="mt-3 text-lg text-muted-foreground">{MASCOT.tagline}</p>
        </div>
      </div>

      {/* Backstory */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl font-semibold"><Cat className="h-5 w-5 text-primary-text" />Backstory</h2>
        <div className="space-y-3 rounded-2xl border bg-card p-5 text-sm leading-relaxed">
          {MASCOT.backstory.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </section>

      {/* The cat says */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl font-semibold"><MessageCircle className="h-5 w-5 text-primary-text" />The cat says</h2>
        <div className="rounded-2xl border bg-card p-6 text-center">
          <p className="min-h-[2.5rem] text-lg italic">{line}</p>
          <Button className="mt-4" onClick={() => { setLine(MASCOT.line()); playSfx('pop'); }}>
            <Sparkles className="mr-1.5 h-4 w-4" />Ask the cat
          </Button>
        </div>
      </section>

      {/*
        Tickets 10017d4f (H Balachandran) and d46defd1 (J So): a shop where
        coins earned by being helpful buy the cat something to wear. Two tickets
        about the same cat, so one page: the shop is here, next to the cat it
        dresses.
      */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Coins className="h-5 w-5 text-primary-text" />
            Wardrobe
          </h2>
          <p className="rounded-full border bg-card px-3 py-1 font-mono text-sm font-semibold tabular-nums">
            {shop ? `${shop.coins} coins` : 'counting coins…'}
          </p>
        </div>
        {shop ? (() => {
          // Ticket 32a4a816: the old copy was a wall of small print. This is the
          // same information as a balance, a goal and a row of earned counts, so
          // collecting something feels like a step rather than a ledger.
          const next = shop.costumes
            .filter((c) => !shop.owned.includes(c.id))
            .sort((a, b) => a.price - b.price)[0];
          const away = next ? Math.max(0, next.price - shop.coins) : 0;
          const pct = next ? Math.min(100, Math.round((shop.coins / next.price) * 100)) : 100;
          return (
            <div className="rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Your coins</p>
                  <p className="text-3xl font-bold tabular-nums">{shop.coins}</p>
                </div>
                <div className="min-w-[12rem] flex-1">
                  {next ? (
                    <>
                      <p className="text-sm">
                        {away === 0 ? (
                          <>You can afford <b>{next.name}</b> right now.</>
                        ) : (
                          <><b>{away}</b> more for <b>{next.name}</b> ({next.price} coins).</>
                        )}
                      </p>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={next.price} aria-valuenow={Math.min(shop.coins, next.price)} aria-label={`Coins towards ${next.name}`}>
                        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </>
                  ) : (
                    <p className="text-sm">Everything in the wardrobe is yours. Show off.</p>
                  )}
                  <p className="mt-2 text-xs text-muted-foreground">
                    {shop.owned.length} of {shop.costumes.length} collected
                    {shop.gift > 0 ? ` · ${shop.gift} given by an admin` : ''}
                  </p>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: 'Ticked off', value: shop.counts.checklist, coins: 5 },
                  { label: 'Show nights', value: shop.counts.signoff, coins: 2 },
                  { label: 'Cue calls', value: shop.counts.cuecall, coins: 2 },
                  { label: 'Spent', value: shop.spent, coins: 0 },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border bg-muted/30 p-3">
                    <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {s.label}{s.coins ? ` · ${s.coins} each` : ''}
                    </dt>
                    <dd className="mt-0.5 text-lg font-semibold tabular-nums">{s.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-muted-foreground">
                Coins come from being useful, not from asking: tick a checklist item off, sign a show night off or
                answer a cue call. Everything you buy stays yours.
              </p>
          {shop && shop.equipped ? (
            <Button variant="outline" size="sm" className="mt-3" disabled={busy !== null} onClick={() => wear('')}>
              Take it off
            </Button>
          ) : null}
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {(shop?.costumes ?? []).map((c) => {
              const owned = shop?.owned.includes(c.id) ?? false;
              const on = shop?.equipped === c.id;
              const short = shop ? shop.coins < c.price : false;
              return (
                <li
                  key={c.id}
                  className={`flex items-center gap-3 rounded-xl border p-3 ${on ? 'border-primary bg-primary/10' : ''}`}
                >
                  <span className="text-2xl leading-none" aria-hidden>{c.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{c.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{c.blurb}</span>
                  </span>
                  {owned ? (
                    <Button
                      size="sm"
                      variant={on ? 'secondary' : 'outline'}
                      disabled={busy !== null || on}
                      onClick={() => wear(c.id)}
                    >
                      {on ? 'On' : 'Wear'}
                    </Button>
                  ) : (
                    <Button size="sm" disabled={busy !== null || short} onClick={() => buy(c.id, c.name, c.price)}>
                      {c.price} coins
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
            </div>
          );
        })() : (
          <div className="rounded-2xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">Counting your coins…</p>
          </div>
        )}
      </section>

      {/* Ticket 32a4a816: admins could not give coins at all. */}
      {me?.isAdmin && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Gift className="h-5 w-5 text-primary-text" />Give coins
          </h2>
          <div className="space-y-3 rounded-2xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">
              For the helpful things the hub does not record: carrying the flight case, staying to strike, teaching
              someone to coil a cable. Use a negative number to take coins back.
            </p>
            <div className="grid gap-3 sm:grid-cols-[1fr_8rem_1fr_auto]">
              <label className="text-sm">
                <span className="mb-1 block text-muted-foreground">Member</span>
                <select
                  value={giftTo}
                  onChange={(e) => setGiftTo(e.target.value)}
                  aria-label="Member to give coins to"
                  className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                >
                  <option value="">Pick someone…</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{`${m.firstName} ${m.lastName}`.trim()}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-muted-foreground">Coins</span>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={giftAmount}
                  onChange={(e) => setGiftAmount(e.target.value)}
                  aria-label="How many coins"
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-muted-foreground">Why (optional)</span>
                <Input value={giftNote} onChange={(e) => setGiftNote(e.target.value)} maxLength={200} placeholder="Stayed to strike" aria-label="Why they earned it" />
              </label>
              <div className="flex items-end">
                <Button onClick={giveCoins} disabled={gifting}>
                  {gifting ? 'Giving…' : 'Give coins'}
                </Button>
              </div>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="h-3 w-3" />Admins only. Members never have to ask for these: the earned coins are the
              main way.
            </p>
          </div>
        </section>
      )}

      {/* Character sheet */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Character sheet</h2>
        <dl className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2">
          {MASCOT.facts.map((f) => (
            <div key={f.label} className="bg-card p-4">
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">{f.label}</dt>
              <dd className="mt-1 text-sm font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Companion toggle */}
      <section className="flex items-center justify-between gap-4 rounded-2xl border bg-card p-5">
        <div>
          <h3 className="font-semibold">Roaming the app</h3>
          <p className="text-sm text-muted-foreground">Show {catName} in the corner of every page. It is per device, so a shared computer need not have a cat. There is food next to it on desktop: drag it over, or click it, and {catName} eats it.</p>
        </div>
        <Switch checked={!hidden} onCheckedChange={(on) => { setHidden(!on); playSfx('pop'); }} aria-label="Show the cat on every page" />
      </section>
    </div>
  );
}
