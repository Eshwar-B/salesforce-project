({
    handleQuantityChange: function (component, event) {
        // Data of the LWC event: getParam reads a key of "detail"
        component.set('v.quantity', event.getParam('quantity'));
    },

    handleClear: function (component) {
        // Call the @api method of the LWC
        component.find('tile').clearNotes();
    }
})
