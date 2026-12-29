import { LightningElement } from 'lwc';
import { gql, executeMutation } from 'lightning/graphql';
import { reduceErrors } from 'c/ldsUtils';

const CREATE_ACCOUNT = gql`
    mutation createAccount($name: String!) {
        uiapi {
            AccountCreate(input: { Account: { Name: $name } }) {
                Record {
                    Id
                    Name {
                        value
                    }
                }
            }
        }
    }
`;

export default class GraphqlCreate extends LightningElement {
    message = '';

    async handleCreate() {
        const input = this.refs.name;
        if (!input.reportValidity()) {
            return;
        }
        try {
            const { data, errors } = await executeMutation({
                query: CREATE_ACCOUNT,
                variables: { name: input.value }
            });
            if (errors?.length) {
                this.message = reduceErrors(errors).join(', ');
                return;
            }
            const record = data.uiapi.AccountCreate.Record;
            this.message = `Created ${record.Name.value} (${record.Id})`;
        } catch (error) {
            this.message = reduceErrors(error).join(', ');
        }
    }
}
