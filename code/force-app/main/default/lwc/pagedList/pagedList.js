import { LightningElement, api } from 'lwc';

const PAGE_SIZE = 10;

export default class PagedList extends LightningElement {
    @api title = 'List';
    _rows = [];
    page = 1;
    visibleRows = [];

    @api
    get rows() {
        return this._rows;
    }
    set rows(value) {
        this._rows = value ?? [];
        this.showPage(1);
    }

    get pageCount() {
        return Math.max(1, Math.ceil(this._rows.length / PAGE_SIZE));
    }

    get pageText() {
        return `Page ${this.page} of ${this.pageCount}`;
    }

    get isFirst() {
        return this.page === 1;
    }

    get isLast() {
        return this.page === this.pageCount;
    }

    handlePrevious() {
        this.showPage(this.page - 1);
    }

    handleNext() {
        this.showPage(this.page + 1);
    }

    // The list is cut only when the page changes, not at each rendering
    showPage(page) {
        this.page = page;
        const start = (page - 1) * PAGE_SIZE;
        this.visibleRows = this._rows.slice(start, start + PAGE_SIZE);
    }
}
