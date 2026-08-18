public with sharing class OpportunityController {
    public OpportunityController() {

    }

    // @AuraEnabled
    // public static Map<String,List<Opportunity>> getOpportunitiesRecord(String StageName,String sortBy, String sortDirection){

    //     try {
    //         Map<String, List<Opportunity>> opMap = new  Map<String, List<Opportunity>>();
    //         String query = 'SELECT Id, Name, Amount, StageName FROM Opportunity';
    //         String whereClause = StageName != null ? ' WHERE StageName := \'' + StageName + '\'' : ''; 
    //         String sortCondition = ' ORDER BY ' +( sortBy != null ? sortBy : ' Amount ' ) + (sortDirection != null ? sortDirection : '  ASC ') + ' LIMIT 20'; 
    //         String q = query + whereClause + sortCondition;
    //         List<Opportunity> result = Database.query(q);
    //         opMap.put('data', result);
    //         return opMap;
            
    //     } catch (Exception e) {
    //         throw new AuraHandledException(e.getMessage());
    //     }
    // }


    @AuraEnabled
    public static List<Opportunity> getOpportunitiesRecord(String StageName, String sortBy, String sortDirection) {
        
        String baseQuery = 'SELECT Id, Name, Amount, StageName, CloseDate FROM Opportunity';
        
        // Build WHERE clause
        String whereClause = (StageName != null && StageName != '' && StageName != 'All Stages')
            ? ' WHERE StageName = \'' + String.escapeSingleQuotes(StageName) + '\'' 
            : '';
        
        // Build ORDER BY clause
        String orderByField = (sortBy != null && sortBy != '') ? sortBy : 'Amount';
        String orderDirection = (sortDirection != null && sortDirection != '') ? sortDirection : 'ASC';
        
        String sortCondition = ' ORDER BY ' + orderByField + ' ' + orderDirection + ' LIMIT 20';
        
        String finalQuery = baseQuery + whereClause + sortCondition;
        System.debug('Final Query: ' + finalQuery);
        
        List<Opportunity> result = Database.query(finalQuery);
        
        return result;
    }



    @AuraEnabled
    public static List<Map<String, String>> getPicklistOptions(String objectApiName, String fieldName) {
        List<Map<String, String>> options = new List<Map<String, String>>();
        
        try {
            Schema.SObjectType objType = Schema.getGlobalDescribe().get(objectApiName);
            if (objType == null) return options;
            
            Map<String, Schema.SObjectField> fieldMap = objType.getDescribe().fields.getMap();
            Schema.SObjectField targetField = fieldMap.get(fieldName);
            if (targetField == null) return options;
            
            // FIXED LINE: Removed the accidental .getWith()
            List<Schema.PicklistEntry> picklistEntries = targetField.getDescribe().getPicklistValues();
            
            for (Schema.PicklistEntry entry : picklistEntries) {
                if (entry.isActive()) {
                    Map<String, String> option = new Map<String, String>();
                    option.put('label', entry.getLabel());
                    option.put('value', entry.getValue());
                    options.add(option);
                }
            }
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
        
        return options;
    }


}


