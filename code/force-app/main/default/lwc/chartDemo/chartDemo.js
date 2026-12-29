import { LightningElement } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import MINI_CHART from '@salesforce/resourceUrl/miniChart';

export default class ChartDemo extends LightningElement {
    rows = [
        { label: 'North', value: 40 },
        { label: 'South', value: 25 },
        { label: 'West', value: 10 }
    ];
    error;
    chart;
    isInitialized = false;

    // The div exists only after the first rendering
    async renderedCallback() {
        if (this.isInitialized) {
            return; // renderedCallback runs many times, the chart is made once
        }
        this.isInitialized = true;
        try {
            await loadScript(this, MINI_CHART);
            this.chart = window.MiniChart.bar(this.refs.chart, this.rows);
        } catch (error) {
            this.error = error;
        }
    }

    disconnectedCallback() {
        this.chart?.destroy();
    }
}
