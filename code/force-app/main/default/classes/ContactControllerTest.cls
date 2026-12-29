@IsTest
private class ContactControllerTest {
    @TestSetup
    static void createData() {
        Account acme = new Account(Name = 'Acme');
        insert acme;
        insert new List<Contact>{
            new Contact(LastName = 'Rao', FirstName = 'Asha', AccountId = acme.Id),
            new Contact(LastName = 'Kumar', FirstName = 'Ravi', AccountId = acme.Id)
        };
    }

    private static List<Contact> load() {
        return ContactController.getContacts([SELECT Id FROM Account LIMIT 1].Id);
    }

    @IsTest
    static void returnsContactsInOrder() {
        List<Contact> contacts = load();
        Assert.areEqual(2, contacts.size());
        Assert.areEqual('Kumar', contacts[0].LastName);
    }

    @IsTest
    static void updatesSeveralContacts() {
        List<Contact> changes = new List<Contact>();
        for (Contact c : load()) {
            changes.add(new Contact(Id = c.Id, Phone = '555-0100'));
        }
        ContactController.updateContacts(changes);
        for (Contact c : [SELECT Phone FROM Contact]) {
            Assert.areEqual('555-0100', c.Phone);
        }
    }

    @IsTest
    static void deletesOneContact() {
        ContactController.deleteContact(load()[0].Id);
        Assert.areEqual(1, [SELECT COUNT() FROM Contact]);
    }

    @IsTest
    static void sendsAReadableError() {
        try {
            // Required field is empty
            ContactController.updateContacts(
                new List<Contact>{ new Contact(Id = load()[0].Id, LastName = '') }
            );
            Assert.fail('An exception was expected');
        } catch (AuraHandledException e) {
            Assert.isNotNull(e);
        }
    }
}
