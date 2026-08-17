import { LightningElement, track} from 'lwc';
import getOpportunitiesRecord from '@salesforce/apex/OpportunityController.getOpportunitiesRecord';
import getPicklistOptions from '@salesforce/apex/OpportunityController.getPicklistOptions';

  
export default class OpportunityStageFilterTable extends LightningElement {
    data;
    columns = [
        { label: 'Id', fieldName: 'Id', sortable: true },
        { label: 'Name', fieldName: 'Name', sortable: true },
        { label: 'Amount', fieldName: 'Amount', sortable: true },
        { label: 'StageName', fieldName: 'StageName', sortable: true }
    ]
    stageNameOptions;
    selectedStageName = null;
    @track sortBy= null;
    @track sortDirection= null;
    
    connectedCallback() {
        this.loadPickListOptions();
        this.loadData();
    }

    async loadPickListOptions() {
        try {
            let options = await getPicklistOptions({ objectApiName: 'Opportunity', fieldName: 'StageName' })
            
            if (options) {
                this.stageNameOptions = options;
            }
        } catch (error) {
            console.log('Picklist ===> Error ',JSON.stringify(error));
        }
    }

    async loadData() {
        try {
            let result = await getOpportunitiesRecord({StageName : this.selectedStageName, sortBy : this.sortBy, sortDirection : this.sortDirection});
            if (result.data) {
                this.data = result.data;
            }
            console.log('DaTA================> ', result);
        } catch (error) {
            console.log('Error in Record Fetching ', JSON.stringify(error));
        }
    }

    handleStageNameChange(event) {
        this.selectedStageName = event.target.value;
    }

    onHandleSort(event) {
        // Get the field name (column API name)
        this.sortBy = event.detail.fieldName;

        // Get the sort direction ('asc' or 'desc')
        this.sortDirection = event.detail.sortDirection;
        console.log('DEATILS :: +++ ',event.detail)

        console.log('Sorting by:', this.sortBy);
        console.log('Direction:', this.sortDirection);

        // Reload data from Apex with new sort parameters
        this.loadData();
    }


}