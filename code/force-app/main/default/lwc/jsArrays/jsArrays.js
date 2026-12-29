import { LightningElement } from 'lwc';

export default class JsArrays extends LightningElement {
    deals = [
        { id: 'd1', name: 'Alpha', stage: 'Open', amount: 100 },
        { id: 'd2', name: 'Beta', stage: 'Lost', amount: 300 },
        { id: 'd3', name: 'Gamma', stage: 'Open', amount: 250 }
    ];

    // filter keeps some items. map changes each item.
    get openDeals() {
        return this.deals
            .filter((deal) => deal.stage === 'Open')
            .map((deal) => ({
                ...deal,
                label: `${deal.name} (${deal.amount})`
            }));
    }

    // reduce turns the whole array into one value. It starts at 0.
    get totalOpen() {
        return this.openDeals.reduce((sum, deal) => sum + deal.amount, 0);
    }

    // find returns the first match, or undefined
    get firstBigDealName() {
        return this.deals.find((deal) => deal.amount > 200)?.name ?? 'None';
    }

    // some returns true when at least one item matches
    get hasLostDeal() {
        return this.deals.some((deal) => deal.stage === 'Lost') ? 'Yes' : 'No';
    }
}
