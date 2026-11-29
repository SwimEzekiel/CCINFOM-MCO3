document.addEventListener('alpine:init', () => {
    Alpine.data('tabs', () => ({
  		activeTab: 'Projects',
  		tabs: [
  		  { name: 'Projects', route: '/api/projects' },
  		  { name: 'Contracts', route: '/api/contracts' },
  		  { name: 'Contractors', route: '/api/contractors' },
  		  { name: 'Progress', route: '/api/progress' },
  		  { name: 'Inspections', route: '/api/inspections' },
  		  { name: 'Corrective actions', route: '/api/corrective-actions' },
  		  { name: 'Report 1', report: true },
  		  { name: 'Report 2', report: true },
  		  { name: 'Report 3', report: true },
  		  { name: 'Report 4', report: true }
  		],
  		items: [],
  		columns: [],
  		loading: false,
  		error: '',

  		async selectTab(tab) {
  			this.activeTab = tab.name;
  			this.items = [];
  			this.columns = [];
  			this.error = '';
  			if (tab.report)
  				return;
  			this.loading = true;
  			try {
  				const response = await fetch(tab.route, {
  					method: 'GET',
  					headers: {
  						'Accept': 'application/json'
  					}
  				});

  				if (!response.ok)
  					throw new Error(`Request failed (${response.status} ${response.statusText})`);

  				const payload = await response.json();

  				// Accept either a plain array or an object containing an items array.
  				const rows = Array.isArray(payload) ? payload : (Array.isArray(payload.items) ? payload.items : []);
  				this.items = rows;
  				this.columns = rows.length && rows[0] && typeof rows[0] === 'object' ? Object.keys(rows[0]) : [];
  			} catch (err) {
  				this.error = err.message || 'Unable to load data.';
  			} finally {
  				this.loading = false;
  			}
  	 	},

  		displayValue(value) {
  			if (value === null || value === undefined)
  				return '';
  			if (typeof value === 'object')
  				return JSON.stringify(value);
  	  		return String(value);
  		}
	}))
})

function dashboard() {
	return ;
}
