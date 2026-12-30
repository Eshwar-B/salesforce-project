import { LightningElement, wire } from 'lwc';
import { getListRecordsByName } from 'lightning/uiListsApi';

export default class ListViewDemo extends LightningElement {
    pageToken = null; // null = first page. With undefined, the wire never runs.

    @wire(getListRecordsByName, {
        objectApiName: 'Account',
        listViewApiName: 'AllAccounts',
        fields: ['Account.Name'],
        sortBy: ['Account.Name'],
        pageSize: 5,
        pageToken: '$pageToken'
    })
    listView;

    get rows() {
        const records = this.listView.data?.records ?? [];
        return records.map((record) => ({
            id: record.id,
            name: record.fields.Name.value
        }));
    }

    get isLastPage() {
        return !this.listView.data?.nextPageToken;
    }

    handleNext() {
        this.pageToken = this.listView.data.nextPageToken;
    }
}
