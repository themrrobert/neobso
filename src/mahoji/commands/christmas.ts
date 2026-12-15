import { Time } from '@oldschoolgg/toolkit';

import { getChristmas2026Data, isChristmas2026Active } from '@/lib/bso/christmas2026Neo.js';
import type { ChristmasDeliveryTaskOptions } from '@/lib/types/minions.js';
import { formatTripDuration } from '@/lib/util/minionUtils.js';

export const christmasCommand = defineCommand({
	name: 'christmas',
	flags: ['REQUIRES_LOCK'],
	description: 'Christmas 2026 event.',
	options: [
		{
			type: 'Subcommand',
			name: 'status',
			description: 'Show your Christmas present statistics.',
			options: []
		},
		{
			type: 'Subcommand',
			name: 'deliverpresents',
			description: 'Deliver your Christmas presents.',
			options: [
				{
					type: 'Integer',
					name: 'quantity',
					description: 'How many presents to deliver. Defaults to all.',
					required: false,
					min_value: 1
				}
			]
		}
	],
	run: async ({ options, user, channelId }) => {
		if (options.status) {
			await user.sync();
			const data = getChristmas2026Data(user.user.christmas_2026_neo);
			return '🎄 **Christmas 2026**\n🎁 Collected: **' + data.collected.toLocaleString() +
				'**\n📦 Remaining: **' + data.remaining.toLocaleString() +
				'**\n✅ Delivered: **' + data.delivered.toLocaleString() +
				'**\n👹 Stolen: **' + data.stolen.toLocaleString() + '**';
		}
		if (!isChristmas2026Active()) return '🎄 **Christmas 2026**\nThe event is over.';
		if (await user.minionIsBusy()) return '🎄 **Christmas delivery**\nYour minion is currently busy.';
		if (!options.deliverpresents) return '🎄 **Christmas delivery**\nUse /christmas deliverpresents.';
		await user.sync();
		const data = getChristmas2026Data(user.user.christmas_2026_neo);
		if (!data.remaining) return '🎁 **Christmas delivery**\nYou have no presents. Find some by completing trips!';
		const quantity = options.deliverpresents.quantity ?? data.remaining;
		if (quantity > data.remaining) {
			return '🎁 **Christmas delivery**\nYou only have **' + data.remaining.toLocaleString() + '** presents remaining.';
		}
		if (quantity > Math.floor(2_147_483_647 / Time.Minute)) {
			return '🎁 **Christmas delivery**\nChoose a smaller quantity.';
		}
		const duration = quantity * Time.Minute;
		await ActivityManager.startTrip<ChristmasDeliveryTaskOptions>({
			type: 'ChristmasDelivery',
			cantBeDoubled: true,
			userID: user.id,
			channelId,
			duration,
			quantity
		});
		return '🎄 **Delivering ' + quantity.toLocaleString() + ' presents!**\nYour minion will return in ' +
			formatTripDuration(user, duration) + '.';
	}
});
