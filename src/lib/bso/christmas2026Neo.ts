import { christmas2026Candy, christmas2026ChaseItems } from '@/lib/bso/christmas2026NeoItems.js';
import { Time } from '@oldschoolgg/toolkit';
import { Bank, LootTable } from 'oldschooljs';
import { z } from 'zod';

export const Christmas2026Data = z.object({
	collected: z.number().int().nonnegative().default(0),
	remaining: z.number().int().nonnegative().default(0),
	delivered: z.number().int().nonnegative().default(0),
	stolen: z.number().int().nonnegative().default(0)
});

export type Christmas2026Data = z.infer<typeof Christmas2026Data>;

let clueTable: LootTable | undefined;

function getChristmas2026ClueTable() {
	return clueTable ??= new LootTable()
		.add('Clue scroll (master)', 1, 10)
		.add('Clue scroll (grandmaster)');
}

export function isChristmas2026Active(date = new Date()) {
	return date >= new Date('2026-12-01T00:00:00.000Z') && date < new Date('2027-01-06T00:00:00.000Z');
}

export function getChristmas2026Data(value: unknown): Christmas2026Data {
	return Christmas2026Data.parse(value ?? {});
}

export async function handleChristmas2026TripFinish({
	duration,
	rng,
	user
}: {
	duration: number;
	rng: RNGProvider;
	user: MUser;
}) {
	if (!isChristmas2026Active()) return;
	let found = 0;
	for (let minute = 0; minute < Math.floor(duration / Time.Minute); minute++) {
		if (rng.roll(10)) found++;
	}
	if (!found) return;

	await user.transactItems({
		otherUpdates: syncedUser => {
			const data = getChristmas2026Data(syncedUser.user.christmas_2026_neo);
			return {
				christmas_2026_neo: { ...data, collected: data.collected + found, remaining: data.remaining + found }
			};
		}
	});
	return '\n\n🎁 **Christmas presents**\nYou found **' + found.toLocaleString() + '** present' +
		(found === 1 ? '' : 's') + '! Deliver them with `/christmas deliverpresents`.';
}

export async function deliverChristmas2026Presents({
	user,
	quantity,
	rng
}: {
	user: MUser;
	quantity: number;
	rng: RNGProvider;
}) {
	await user.sync();
	const available = getChristmas2026Data(user.user.christmas_2026_neo).remaining;
	const amount = Math.min(quantity, available);
	const loot = new Bank();
	let stolen = 0;
	const candies = [...christmas2026Candy];
	for (let i = 0; i < amount; i++) {
		if (rng.roll(5)) {
			stolen++;
			continue;
		}
		loot.add(rng.pick(candies).id);
		if (rng.roll(400)) loot.add('Smokey');
		if (rng.roll(50)) loot.add('Christmas cracker');
		if (rng.roll(10)) loot.add(getChristmas2026ClueTable().roll());
		for (const item of christmas2026ChaseItems) {
			if (rng.roll(500)) loot.add(item.id);
		}
	}
	const delivered = amount - stolen;
	if (amount > 0) {
		await user.transactItems({
			itemsToAdd: loot,
			collectionLog: true,
			otherUpdates: syncedUser => {
				const data = getChristmas2026Data(syncedUser.user.christmas_2026_neo);
				if (data.remaining < amount) throw new Error('Christmas presents changed during delivery.');
				return {
					christmas_2026_neo: {
						...data,
						remaining: data.remaining - amount,
						delivered: data.delivered + delivered,
						stolen: data.stolen + stolen
					}
				};
			}
		});
	}
	return { delivered, stolen, loot };
}
