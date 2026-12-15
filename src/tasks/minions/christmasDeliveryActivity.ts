import { deliverChristmas2026Presents } from '@/lib/bso/christmas2026Neo.js';
import type { ChristmasDeliveryTaskOptions } from '@/lib/types/minions.js';

export const christmasDeliveryTask: MinionTask = {
	type: 'ChristmasDelivery',
	async run(data: ChristmasDeliveryTaskOptions, { user, rng, handleTripFinish }) {
		const { delivered, stolen, loot } = await deliverChristmas2026Presents({ user, quantity: data.quantity, rng });
		const message = `${user.mention}, 🎄 **Christmas delivery complete!**\n🎁 Delivered: **` + delivered.toLocaleString() +
			'**\n👹 Stolen by the Grunch: **' + stolen.toLocaleString() + '**\n🍬 Rewards: ' +
			(loot.length ? '**' + loot.toString() + '**' : '**None**');
		await handleTripFinish({ user, channelId: data.channelId, message, data, loot });
	}
};
