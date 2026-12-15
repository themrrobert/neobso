import { christmas2026Candy, christmas2026ChaseItems } from '@/lib/bso/christmas2026NeoItems.js';
import { setCustomItem } from '@/lib/customItems/util.js';

for (const item of christmas2026Candy) {
	setCustomItem(item.id, item.name, 'Coal', {
		tradeable: true,
		tradeable_on_ge: true,
		customItemData: { cantDropFromMysteryBoxes: true }
	});
}

setCustomItem(christmas2026ChaseItems[0].id, christmas2026ChaseItems[0].name, 'Red partyhat', {
	tradeable: true,
	tradeable_on_ge: true,
	customItemData: { cantDropFromMysteryBoxes: true }
}, 500_000_000);

setCustomItem(christmas2026ChaseItems[1].id, christmas2026ChaseItems[1].name, 'Santa hat', {
	tradeable: true,
	tradeable_on_ge: true,
	customItemData: { cantDropFromMysteryBoxes: true }
}, 500_000_000);
