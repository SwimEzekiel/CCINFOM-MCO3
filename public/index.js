import Alpine from 'https://cdn.jsdelivr.net/npm/alpinejs@3.14.9/dist/module.esm.min.js';

import { EMPTY_HEADER, TABS } from './config.js';
import { request } from './api.js';
import { optionValue, optionLabel, displayValue, money } from './helpers.js';

window.Alpine = Alpine;

document.addEventListener('alpine:init', () => {

  Alpine.data('monitoringApp', () => ({

    // state
    tabs: TABS,

    activeTab: null,
    header: { ...EMPTY_HEADER },
    items: [],
    filterValues: {},
    search: '',

    loading: false,
    saving: false,
    error: '',
    notice: '',

    modalOpen: false,
    modalMode: 'view',

    form: {},
    formErrors: {},

    optionValue,
    optionLabel,
    displayValue,
    money,

    // set initial tab to /projects
    async init() {
      await this.selectTab(this.tabs[0]);
    },

    //
    get formFields() {
      return this.header.columns.filter((column) => !column.readonly);
    },

    get filteredItems() {
      if (!this.search.trim()) {
        return this.items;
      }

      const searchTerm = this.search.toLowerCase();

      return this.items.filter((row) => {
        // filter by search term
        return Object.values(row || {}).some((value) => {
          return this.displayValue(value).toLowerCase().includes(searchTerm);
        });
      });
    },

    // set the tab
    async selectTab(tab) {
      this.activeTab = tab;
      this.header = { ...EMPTY_HEADER };
      this.items = [];
      this.filterValues = {};
      this.search = '';
      this.error = '';
      this.notice = '';
      this.modalOpen = false;

      await this.loadPage();
    },

    //
    async loadPage() {
      this.loading = true;
      this.error = '';

      try {
        const params = new URLSearchParams();

        // set corresponding filters
        Object.entries(this.filterValues).forEach(([key, value]) => {
          if (value !== '' && value !== null && value !== undefined) {
            params.set(key, value);
          }
        });

        // make query string and then await request
        const queryString = params.size ? '?' + params.toString() : '';
        const payload = await request(this.activeTab.route + queryString);

        // set header and items
        this.header = {
          ...EMPTY_HEADER,
          ...payload.header,
          columns: (payload.header?.columns || []).map(column => ({
            ...column,
            label: this.activeTab.columnLabels?.[column.key] || column.label
          }))
        };

        this.items = payload.body || [];
      } catch (error) {
        this.items = [];
        this.error = error.message || 'Unable to load records.';
      } finally {
        this.loading = false;
      }
    },

    // literally just reset filters
    async resetFilters() {
      this.filterValues = {};
      this.search = '';
      await this.loadPage();
    },

    // open the form modal
    openForm(mode, item = null) {
      this.modalMode = mode;
      this.form = item ? { ...item } : {};
      this.formErrors = {};
      this.modalOpen = true;
    },

    // close the form modal
    closeModal() {
      this.modalOpen = false;
      this.formErrors = {};
    },

    // save the form then make the request
    async saveForm() {
      this.saving = true;
      this.error = '';
      this.formErrors = {};

      const method = this.modalMode === 'create' ? 'POST' : 'PUT';
      const body = {};

      this.formFields.forEach((field) => {
        const value = this.form[field.key];

        if (this.fieldVisible(field) && value !== undefined && value !== '') {
          body[field.key] = value;
        }
      });

      try {
        await request(this.activeTab.route, { method, body: JSON.stringify(body) });

        this.modalOpen = false;
        this.notice = this.modalMode === 'create' ? 'Record created.' : 'Record updated.';
        await this.loadPage();
      } catch (error) {
        this.formErrors = error.fieldErrors || {};
        this.error = error.message || 'Unable to save.';
      } finally {
        this.saving = false;
      }
    },

    // req for deletion
    async deleteItem(item) {
      if (!confirm('Delete this record? Only erroneous records without dependent history should be removed.')) {
        return;
      }

      const recordId = item?.id ?? item?.[this.header.key];

      if (recordId === null || recordId === undefined) {
        this.error = 'Unable to determine record key for deletion.';
        return;
      }

      this.loading = true;

      try {
        await request(`${this.activeTab.route}/${encodeURIComponent(recordId)}`, { method: 'DELETE' });

        this.notice = 'Record deleted.';
        await this.loadPage();
      } catch (error) {
        this.error = error.message || 'Delete failed';
      } finally {
        this.loading = false;
      }
    },

    //
    fieldVisible(field) {
      if (!field.showWhen) {
        return true;
      }

      return Object.entries(field.showWhen).every(([key, expectedValue]) => {
        return String(this.form[key] || '') === String(expectedValue);
      });
    },

    optionValue(option) {
      return typeof option === 'object' ? option.value : option;
    },

    optionLabel(option) {
      return typeof option === 'object' ? option.label : option;
    },

    displayValue(value) {
      if (value === null || value === undefined) {
        return '';
      }

      if (typeof value === 'object') {
        return JSON.stringify(value);
      }

      return String(value);
    },

    // text shown in a table cell (formats money columns, otherwise plain text)
    cellText(item, column) {
      const value = item?.[column.key];
      return column.type === 'money' ? this.money(value) : this.displayValue(value);
    },

    money(value) {
      if (value === null || value === undefined || value === '') {
        return '';
      }

      return Number(value).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' });
    }
  }));
});

Alpine.start();
