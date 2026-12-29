import { LightningElement } from 'lwc';

export default class LifecycleParent extends LightningElement {
    isVisible = true;
    value = 1;
    windowWidth = 0;
    isFocusSet = false;

    constructor() {
        super();
        this.log('constructor');
    }

    connectedCallback() {
        this.log('connectedCallback');
        window.addEventListener('resize', this.handleResize);
    }

    renderedCallback() {
        this.log('renderedCallback');
        if (this.isFocusSet) {
            return; // guard: do the setup only once
        }
        this.isFocusSet = true;
        this.template.querySelector('lightning-button')?.focus();
    }

    disconnectedCallback() {
        this.log('disconnectedCallback');
        window.removeEventListener('resize', this.handleResize);
    }

    // An arrow function field, so that "this" is correct and
    // the same function can be removed later
    handleResize = () => {
        this.windowWidth = window.innerWidth;
    };

    handleToggle() {
        this.isVisible = !this.isVisible;
    }

    handleChange() {
        this.value += 1;
    }

    log(hook) {
         
        console.log(`parent ${hook}`);
    }
}
