import { z } from 'zod';
import { createEndpoint, ZiteError } from '#backend';
import { zite } from '#db';
import { grantCoins } from '../lib/catShop';
import { requireAdmin } from '../lib/server';

/**
 * Ticket 32a4a816: "Admins cannot give coins. Why?"
 *
 * Because the balance is counted from things the hub records, which is good,
 * but it left no way to say well done for something the hub does not see. This
 * hands coins over on top of the earned balance. It is admin-only, capped, and
 * the amount can be negative to take back a mistake.
 */
export default createEndpoint({
  description: 'Give a member cat coins, or take them back',
  authenticated: true,
  inputSchema: z.object({
    memberId: z.string().min(1),
    amount: z.number().int().min(-500).max(500).refine((n) => n !== 0, 'Pick an amount.'),
    note: z.string().max(200).optional(),
  }),
  outputSchema: z.object({
    coins: z.number(),
    earned: z.number(),
    gift: z.number(),
  }),
  execute: async ({ context, input }) => {
    await requireAdmin(context.user.email);
    const member = await zite.crewMembers.findOne({ id: input.memberId }).catch(() => null);
    if (!member) throw new ZiteError({ code: 'BAD_REQUEST', message: 'That member does not exist.' });
    const wallet = await grantCoins(input.memberId, input.amount, input.note ?? '');
    return { coins: wallet.coins, earned: wallet.earned, gift: wallet.gift };
  },
});
