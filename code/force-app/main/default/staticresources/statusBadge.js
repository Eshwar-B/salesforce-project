/* A normal web component (custom element), written for these notes.
   It does not use LWC. */
(function () {
    'use strict';

    class StatusBadge extends HTMLElement {
        static get observedAttributes() {
            return ['label'];
        }

        connectedCallback() {
            this.render();
            this.addEventListener('click', () => {
                this.dispatchEvent(new CustomEvent('badgeclick', { detail: this.getAttribute('label') }));
            });
        }

        attributeChangedCallback() {
            this.render();
        }

        render() {
            this.textContent = '● ' + (this.getAttribute('label') || 'unknown');
        }
    }

    if (!customElements.get('status-badge')) {
        customElements.define('status-badge', StatusBadge);
    }
})();
