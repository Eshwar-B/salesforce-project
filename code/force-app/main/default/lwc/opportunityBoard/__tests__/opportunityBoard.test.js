import { createElement } from 'lwc';
import OpportunityBoard from 'c/opportunityBoard';
import { graphql } from 'lightning/graphql';
import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import { updateRecord } from 'lightning/uiRecordApi';

const node = (Id, stage, amount) => ({
    node: {
        Id,
        Name: { value: `Deal ${Id}` },
        StageName: { value: stage },
        Amount: { value: amount, displayValue: `$${amount}` },
        CloseDate: { displayValue: '1/15/2027' },
        Account: null
    }
});
const flushPromises = () => new Promise((resolve) => { setTimeout(resolve, 0); });

describe('c-opportunity-board', () => {
    let element;

    beforeEach(async () => {
        element = createElement('c-opportunity-board', { is: OpportunityBoard });
        document.body.appendChild(element);
        getObjectInfo.emit({ defaultRecordTypeId: '012000000000000AAA' });
        await flushPromises();
        getPicklistValues.emit({
            values: [
                { label: 'Prospecting', value: 'Prospecting' },
                { label: 'Proposal', value: 'Proposal' }
            ]
        });
        graphql.emit({
            uiapi: {
                query: {
                    Opportunity: { edges: [node('1', 'Prospecting', 100), node('2', 'Prospecting', 50)] }
                }
            }
        });
        await flushPromises();
    });

    afterEach(() => {
        document.body.removeChild(element);
        jest.clearAllMocks();
    });

    const columns = () => [...element.shadowRoot.querySelectorAll('c-board-column')];
    const move = (opportunityId, stage) =>
        columns()[0].dispatchEvent(
            new CustomEvent('cardmove', { detail: { opportunityId, stage } })
        );

    it('groups the opportunities by stage', () => {
        expect(columns().map(({ column }) => [column.label, column.cards.length, column.total])).toEqual([
            ['Prospecting', 2, 150],
            ['Proposal', 0, 0]
        ]);
    });

    it('moves a card and saves the stage', async () => {
        updateRecord.mockResolvedValueOnce({});
        move('1', 'Proposal');
        await flushPromises();
        expect(updateRecord).toHaveBeenCalledWith({ fields: { Id: '1', StageName: 'Proposal' } });
        expect(columns()[1].column.cards).toHaveLength(1);
    });

    it('moves the card back when saving fails', async () => {
        updateRecord.mockRejectedValueOnce({ body: { message: 'Not allowed' } });
        move('1', 'Proposal');
        await flushPromises();
        expect(columns()[0].column.cards).toHaveLength(2);
        expect(element.shadowRoot.querySelector('c-error-panel')).not.toBeNull();
    });
});
