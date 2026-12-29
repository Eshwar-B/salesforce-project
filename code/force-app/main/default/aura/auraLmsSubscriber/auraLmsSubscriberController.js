({
    handleMessage: function (component, message) {
        if (message) {
            component.set('v.recordName', message.getParam('recordName'));
        }
    }
})
