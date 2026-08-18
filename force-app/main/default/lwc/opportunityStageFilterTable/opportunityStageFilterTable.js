import { LightningElement } from 'lwc';
import LightningAlert from 'lightning/alert';
import getOpportunitiesRecord from '@salesforce/apex/OpportunityController.getOpportunitiesRecord';
import getPicklistOptions from '@salesforce/apex/OpportunityController.getPicklistOptions';

const BASE_COLUMNS = [
    { label: 'Name', fieldName: 'Name', sortable: true },
    { label: 'Amount', fieldName: 'Amount', sortable: true },
    { label: 'Stage Name', fieldName: 'StageName', sortable: true }
];

export default class OpportunityStageFilterTable extends LightningElement {
    data = [];
    columns = BASE_COLUMNS;
    stageNameOptions = [];
    selectedStageName = null;
    sortBy = null;
    sortDirection = null;

    connectedCallback() {
        this.loadPickListOptions();
        this.loadData();
    }

    async loadPickListOptions() {
        try {
            const options = await getPicklistOptions({ objectApiName: 'Opportunity', fieldName: 'StageName' });
            if (options) {
                this.stageNameOptions = options;
            }
        } catch (error) {
            this.handleError('Failed to load picklist options.', error);
        }
    }

    async loadData() {
        try {
            // FIXED: Apex return values are directly assigned, result.data is incorrect here
            const result = await getOpportunitiesRecord({
                StageName: this.selectedStageName, 
                sortBy: this.sortBy, 
                sortDirection: this.sortDirection
            });
            this.data = result || []; 
            console.log(this.data);
        } catch (error) {
            this.handleError('Failed to fetch opportunity records.', error);
        }
    }

    handleStageNameChange(event) {
        this.selectedStageName = event.target.value;
        this.loadData();
    }

    onHandleSort(event) {
        this.sortBy = event.detail.fieldName;
        this.sortDirection = event.detail.sortDirection;
        this.loadData();
    }

    handleToggleCloseDate(event) {
        const isChecked = event.target.checked;
        if (isChecked) {
            this.columns = [ ...BASE_COLUMNS, { label: 'Close Date', fieldName: 'CloseDate', type: 'date', sortable: true } ];
        } else {
            this.columns = BASE_COLUMNS;
        }
    }

    // Centralized, user-friendly error handling method
    async handleError(customMessage, error) {
        console.error(customMessage, JSON.stringify(error));
        let displayMessage = error?.body?.message || error?.message || 'An unknown error occurred.';
        
        await LightningAlert.open({
            message: `${customMessage} Details: ${displayMessage}`,
            theme: 'error',
            label: 'Error Encountered',
        });
    }
}
