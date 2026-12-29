({
    // Client-side controller: event handlers
    doInit: function (component, event, helper) {
        helper.loadAccounts(component);
    },

    handleReload: function (component, event, helper) {
        helper.loadAccounts(component);
    }
})
