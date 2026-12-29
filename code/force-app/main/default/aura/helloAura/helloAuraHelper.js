({
    // Helper: shared logic
    loadAccounts: function (component) {
        var action = component.get('c.getAccounts'); // Apex method
        action.setCallback(this, function (response) {
            if (response.getState() === 'SUCCESS') {
                component.set('v.accounts', response.getReturnValue());
            } else {
                console.error(response.getError());
            }
        });
        $A.enqueueAction(action);
    }
})
