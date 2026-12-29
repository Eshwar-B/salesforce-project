/** Contact data for the datatable and the Contact Manager project. */
public with sharing class ContactController {
    @AuraEnabled(cacheable=true)
    public static List<Contact> getContacts(Id accountId) {
        return [
            SELECT Id, Name, FirstName, LastName, Email, Phone
            FROM Contact
            WHERE AccountId = :accountId
            WITH USER_MODE
            ORDER BY LastName, FirstName
            LIMIT 200
        ];
    }

    // One transaction for all rows: all are saved, or none
    @AuraEnabled
    public static void updateContacts(List<Contact> contacts) {
        try {
            update as user contacts;
        } catch (DmlException e) {
            throw new AuraHandledException(e.getDmlMessage(0));
        }
    }

    @AuraEnabled
    public static void deleteContact(Id contactId) {
        try {
            delete as user new Contact(Id = contactId);
        } catch (DmlException e) {
            throw new AuraHandledException(e.getDmlMessage(0));
        }
    }
}
