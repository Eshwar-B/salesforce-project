import { LightningElement, wire } from 'lwc';
import { gql, graphql } from 'lightning/graphql';
import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import { updateRecord } from 'lightning/uiRecordApi';
import OPPORTUNITY_OBJECT from '@salesforce/schema/Opportunity';
import STAGE_FIELD from '@salesforce/schema/Opportunity.StageName';

const OPEN_OPPORTUNITIES = gql`
    query openOpportunities {
        uiapi {
            query {
                Opportunity(
                    first: 200
                    where: { IsClosed: { eq: false } }
                    orderBy: { CloseDate: { order: ASC } }
                ) {
                    edges {
                        node {
                            Id
                            Name { value }
                            StageName { value }
                            Amount { value displayValue }
                            CloseDate { displayValue }
                            Account { Name { value } }
                        }
                    }
                }
            }
        }
    }
`;

export default class OpportunityBoard extends LightningElement {
    opportunities = [];
    stages = [];
    error;
    refresh;

    @wire(getObjectInfo, { objectApiName: OPPORTUNITY_OBJECT })
    objectInfo;

    @wire(getPicklistValues, {
        recordTypeId: '$objectInfo.data.defaultRecordTypeId',
        fieldApiName: STAGE_FIELD
    })
    wiredStages({ data, error }) {
        if (data) {
            this.stages = data.values.map(({ label, value }) => ({ label, value }));
        } else if (error) {
            this.error = error;
        }
    }

    @wire(graphql, { query: OPEN_OPPORTUNITIES })
    wiredOpportunities({ data, errors, refresh }) {
        this.refresh = refresh;
        if (data) {
            // Flat objects are easier for the child components
            this.opportunities = data.uiapi.query.Opportunity.edges.map(({ node }) => ({
                id: node.Id,
                name: node.Name.value,
                stage: node.StageName.value,
                amount: node.Amount?.value ?? 0,
                amountText: node.Amount?.displayValue ?? 'no amount',
                closeDate: node.CloseDate?.displayValue,
                accountName: node.Account?.Name?.value ?? 'no account'
            }));
        } else if (errors) {
            this.error = errors;
        }
    }

    // One column for each stage, with its cards and the sum
    get columns() {
        return this.stages.map((stage) => {
            const cards = this.opportunities.filter((item) => item.stage === stage.value);
            return {
                ...stage,
                cards,
                total: cards.reduce((sum, item) => sum + item.amount, 0)
            };
        });
    }

    async handleCardMove(event) {
        const { opportunityId, stage } = event.detail;
        const card = this.opportunities.find((item) => item.id === opportunityId);
        if (!card || card.stage === stage) {
            return;
        }
        const oldStage = card.stage;
        this.error = undefined;
        this.setStage(opportunityId, stage); // show the change at once
        try {
            await updateRecord({ fields: { Id: opportunityId, StageName: stage } });
        } catch (error) {
            this.setStage(opportunityId, oldStage); // take the change back
            this.error = error;
            return;
        }
        await this.refresh?.();
    }

    setStage(opportunityId, stage) {
        this.opportunities = this.opportunities.map((item) =>
            (item.id === opportunityId ? { ...item, stage } : item)
        );
    }
}
