import Alpine from 'https://cdn.jsdelivr.net/npm/alpinejs@3.14.9/dist/module.esm.min.js';

import { EMPTY_HEADER, TABS } from './config.js';
import { request } from './api.js';
import { optionValue, optionLabel, displayValue, money } from './helpers.js';

window.Alpine = Alpine;

// The API may send filters as { key: {...} } or as an array; always work with an array.
function normalizeFilters(filters) {
  if (Array.isArray(filters)) {
    return filters;
  }

  return Object.entries(filters || {}).map(([key, filter]) => ({ key, ...filter }));
}

// A lookup endpoint may return [...], { options: [...] }, { body: [...] } or { data: [...] }.
function normalizeOptions(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  return payload?.options ?? payload?.body ?? payload?.data ?? [];
}

document.addEventListener('alpine:init', () => {

  Alpine.data('monitoringApp', () => ({

    // state
    tabs: TABS,

    activeTab: null,
    header: { ...EMPTY_HEADER },
    items: [],
    filterValues: {},
    search: '',

    // options fetched from `optionsSource` endpoints, keyed by URL
    lookups: {},

    loading: false,
    saving: false,
    error: '',
    notice: '',

    modalOpen: false,
    modalMode: 'view',
    editingId: null,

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

    // form inputs come from header.fields
    // keys like project numbers are simply never listed there, so they can't be typed in.
    get formFields() {
      return (this.header.fields || []).filter((field) => !field.readonly);
    },

    get activeFilterCount() {
      return Object.values(this.filterValues).filter((v) => v !== '' && v !== null && v !== undefined).length;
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
      this.lookups = {}; // refetch dropdown options so they're fresh per tab
      this.search = '';
      this.error = '';
      this.notice = '';
      this.modalOpen = false;

      await this.loadPage();
    },

    // options for a field/filter: inline `options`, or the fetched `optionsSource`
    optionsFor(def) {
      return def.options || this.lookups[def.optionsSource] || [];
    },

    // fetch every optionsSource used by the form fields and filters (each URL once)
    async loadLookups() {
      const sources = [...this.header.fields, ...this.header.filters]
        .map((def) => def.optionsSource)
        .filter((source) => source && !this.lookups[source]);

      await Promise.all([...new Set(sources)].map(async (source) => {
        try {
          this.lookups[source] = normalizeOptions(await request(source));
        } catch (error) {
          // not cached, so it retries next time
          this.error = `Unable to load options (${source}): ${error.message}`;
        }
      }));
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

        // set header and items (labels now come straight from the API)
        this.header = {
          ...EMPTY_HEADER,
          ...payload.header,
          columns: payload.header?.columns || [],
          fields: payload.header?.fields || [],
          filters: normalizeFilters(payload.header?.filters)
        };

        this.items = payload.body || [];

        await this.loadLookups();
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

    recordId(item) {
      return item?.id ?? item?.[this.header.key];
    },

    // open the form modal
    // create a blank form. edit/view: fetch the raw record (keyed by field keys) so every input prefills
    async openForm(mode, item = null) {
      this.modalMode = mode;
      this.editingId = item ? this.recordId(item) : null;
      this.formErrors = {};
      this.error = '';

      if (!item) {
        this.form = {};
        this.modalOpen = true;
        return;
      }

      if (this.editingId === null || this.editingId === undefined) {
        this.error = 'Unable to determine record key.';
        return;
      }

      this.loading = true;

      try {
        const record = await request(`${this.activeTab.route}/${encodeURIComponent(this.editingId)}`);

        this.form = { ...record };
        this.modalOpen = true;
      } catch (error) {
        this.error = error.message || 'Unable to load record.';
      } finally {
        this.loading = false;
      }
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

      const isCreate = this.modalMode === 'create';
      const body = {};

      // only send fields the API declared; optional fields may stay empty
      this.formFields.forEach((field) => {
        if (!this.fieldVisible(field)) {
          return;
        }

        const value = this.form[field.key];

        if (value !== undefined && value !== '') {
          body[field.key] = value;
        } else if (!isCreate && value === '') {
          body[field.key] = null; // user cleared an optional field while editing
        }
      });

      try {
        if (!isCreate && (this.editingId === null || this.editingId === undefined)) {
          throw new Error('Unable to determine record key for update.');
        }

        const url = isCreate
          ? this.activeTab.route
          : `${this.activeTab.route}/${encodeURIComponent(this.editingId)}`;

        await request(url, { method: isCreate ? 'POST' : 'PUT', body: JSON.stringify(body) });

        this.modalOpen = false;
        this.notice = isCreate ? 'Record created.' : 'Record updated.';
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

      const recordId = this.recordId(item);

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

    // text shown in a table cell (formats money columns, otherwise plain text)
    cellText(item, column) {
      const value = item?.[column.key];
      return column.type === 'money' ? this.money(value) : this.displayValue(value);
    }
  }));
});

Alpine.start();
