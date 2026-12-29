import { LightningElement, wire } from 'lwc';
import { gql, graphql } from 'lightning/graphql';

// first = page size, after = position where the page starts
const QUERY = gql`
    query bigAccounts($minRevenue: Currency, $after: String) {
        uiapi {
            query {
                Account(
                    first: 5
                    after: $after
                    where: { AnnualRevenue: { gte: $minRevenue } }
                    orderBy: { Name: { order: ASC } }
                ) {
                    edges {
                        node {
                            Id
                            Name {
                                value
                            }
                            AnnualRevenue {
                                displayValue
                            }
                            Contacts(first: 3) {
                                edges {
                                    node {
                                        Id
                                        Name {
                                            value
                                        }
                                    }
                                }
                            }
                        }
                    }
                    pageInfo {
                        hasNextPage
                        endCursor
                    }
                }
            }
        }
    }
`;

export default class GraphqlAccounts extends LightningElement {
    minRevenue = 0;
    after = null;
    accounts = [];
    pageInfo;
    errors;
    refresh; // function from the wire result

    // A new object for each change, so the wire runs again
    get variables() {
        return { minRevenue: this.minRevenue, after: this.after };
    }

    @wire(graphql, { query: QUERY, variables: '$variables' })
    wiredAccounts({ data, errors, refresh }) {
        this.refresh = refresh;
        this.errors = errors;
        if (!data) {
            return;
        }
        const connection = data.uiapi.query.Account;
        this.pageInfo = connection.pageInfo;
        this.accounts = connection.edges.map(({ node }) => ({
            id: node.Id,
            name: node.Name.value,
            revenue: node.AnnualRevenue.displayValue,
            contactNames:
                node.Contacts.edges
                    .map((edge) => edge.node.Name.value)
                    .join(', ') || 'none'
        }));
    }

    get isLastPage() {
        return !this.pageInfo?.hasNextPage;
    }

    handleRevenueChange(event) {
        this.minRevenue = Number(event.detail.value) || 0;
        this.after = null; // a new filter starts at the first page
    }

    handleNext() {
        this.after = this.pageInfo.endCursor;
    }

    handleRefresh() {
        return this.refresh?.();
    }
}
