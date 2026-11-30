document.addEventListener('alpine:init', () => {
  const EMPTY_HEADER = { title: '', description: '', key: '', editable: false, columns: [], filters: [] };

  Alpine.data('monitoringApp', () => ({
    tabs: [
      { name: 'Projects', route: '/api/projects' },
      { name: 'Contracts', route: '/api/contracts' },
      { name: 'Contractors', route: '/api/contractors' },
      { name: 'Progress', route: '/api/progress' },
      { name: 'Inspections', route: '/api/inspections' },
      { name: 'Corrective actions', route: '/api/corrective-actions' },
      { name: 'Report 1', route: '/api/reports/1' },
      { name: 'Report 2', route: '/api/reports/2' },
      { name: 'Report 3', route: '/api/reports/3' },
      { name: 'Report 4', route: '/api/reports/4' }
    ],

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
        return Object.values(row || {}).some((value) => {
          return this.displayValue(value).toLowerCase().includes(searchTerm);
        });
      });
    },

    // get the response
    async request(url, options = {}) {
      const headers = { Accept: 'application/json' };

      if (options.body) {
        headers['Content-Type'] = 'application/json';
      }

      const response = await fetch(url, { ...options, headers });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        const error = new Error(payload.error || `Request failed (${response.status} ${response.statusText})`);

        error.fieldErrors = payload.errors || {};
        throw error;
      }

      return payload;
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
        const payload = await this.request(this.activeTab.route + queryString);

        // set header and items
        this.header = { ...EMPTY_HEADER, ...payload.header };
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
        await this.request(this.activeTab.route, { method, body: JSON.stringify(body) });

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
        await this.request(`${this.activeTab.route}/${encodeURIComponent(recordId)}`, { method: 'DELETE' });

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

    money(value) {
      if (value === null || value === undefined || value === '') {
        return '';
      }

      return Number(value).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' });
    }
  }));
});
