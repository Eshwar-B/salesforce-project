@IsTest
private class AccountControllerTest {
    @TestSetup
    static void createData() {
        insert new List<Account>{
            new Account(Name = 'Acme India', Industry = 'Energy'),
            new Account(Name = 'Globex', Industry = 'Banking')
        };
    }

    @IsTest
    static void returnsAccountsInOrder() {
        List<Account> result = AccountController.getAccounts();
        Assert.areEqual(2, result.size());
        Assert.areEqual('Acme India', result[0].Name);
    }

    @IsTest
    static void searchesByPartOfTheName() {
        Assert.areEqual(1, AccountController.searchAccounts('glob').size());
        Assert.areEqual(0, AccountController.searchAccounts(' ').size());
    }

    @IsTest
    static void updatesTheRating() {
        Account acme = [SELECT Id FROM Account WHERE Name = 'Acme India'];
        AccountController.rateAccount(acme.Id, 'Hot');
        acme = [SELECT Rating FROM Account WHERE Id = :acme.Id];
        Assert.areEqual('Hot', acme.Rating);
    }

    @IsTest
    static void refusesMissingInput() {
        try {
            AccountController.rateAccount(null, 'Hot');
            Assert.fail('An exception was expected');
        } catch (AuraHandledException e) {
            Assert.isNotNull(e);
        }
    }
}
