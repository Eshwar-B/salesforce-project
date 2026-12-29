/**
 * Apex methods for the LWC examples.
 * API version 67.0 or later: SOQL and DML run in user mode by default.
 * The access mode is still written here, so that every reader can see it.
 */
public with sharing class AccountController {
    private static final Integer MAX_ROWS = 50;

    // For @wire: cacheable = true, and no DML
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccounts() {
        return [
            SELECT Id, Name, Industry, AnnualRevenue
            FROM Account
            WITH USER_MODE
            ORDER BY Name
            LIMIT :MAX_ROWS
        ];
    }

    @AuraEnabled(cacheable=true)
    public static List<Account> searchAccounts(String searchKey) {
        if (String.isBlank(searchKey)) {
            return new List<Account>();
        }
        // A bind variable is safe against SOQL injection
        String pattern = '%' + searchKey.trim() + '%';
        return [
            SELECT Id, Name, Industry
            FROM Account
            WHERE Name LIKE :pattern
            WITH USER_MODE
            ORDER BY Name
            LIMIT :MAX_ROWS
        ];
    }

    // Changes data, so it is not cacheable. Call it imperatively.
    @AuraEnabled
    public static Account rateAccount(Id accountId, String rating) {
        if (accountId == null || String.isBlank(rating)) {
            throw new AuraHandledException('Account and rating are required.');
        }
        try {
            Account record = new Account(Id = accountId, Rating = rating);
            update as user record;
            return record;
        } catch (DmlException e) {
            // Send a text that the user can understand
            throw new AuraHandledException(e.getDmlMessage(0));
        }
    }
}
