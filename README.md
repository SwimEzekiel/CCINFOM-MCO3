# CCINFOM-MCO3

- ALIP, Rafael Prince Naif E. 
- ALVAREZ, Ezekiel S.
- BELTRAN, Matthew Alfonso
- MARTINEZ, Simon Jaxith T.

---

## Usage

Installing dependencies

```bash
npm install
```

Running the server - ensure that you've setup your `.env` for `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_PORT`, and `MYSQL_DATABASE`.

```bash
npm run dev
```

---

## Architecture

**Back-end**

This project follows an app-based architecture. Each tab/module gets its own directory with corresponding validator, router, and serivce modules.
Special modules are in `/utils` and `/config` where the "hard-coded" stuff lays.

Queries are all stored in service modules. Routers generally have the same structured HTTP responses. Besides the raw values retrieved from the database, the responses include the following:
- **Columns**: The columns being served in the response as well as their corresponding human-readable labels to be used in the front-end.
- **Fields**: The input fields to be used for edits and creations, as well as corresponding human-readable labels and input types. This differs from columns because not all columns should be based on the person's input like reference numbers and identifiers.
- **Filters**: The filter fields to be used for making special requests or specific filtered requests to the server as well as corresponding human-readable labels and input types. This differs from the columns as certain things like dates require ranges while things with preset values such as status need to be a dropdown.

Responses follow this general JSON format:
```javascript
{
  /* metadata and pertinent information */
  header: { 
    /* title of the table */
    title: 'Projects', 
    /* description of the table  */
    description: 'Infrastructure projects', 
    /* main key for table values */
    key: 'project_name',
    /* editability */
    editable: true, 
    /* columns and their corresponding readable labels */
    columns: projectColumns, 
    /* input fields and their corresponding readable labels and input types */
    fields: projectFields,   
    /* filter input fields and their corresponding readable labels and input types */
    filters: projectFilters, 
  },
  /* main content or rows of the table */
  body: rows
};
```

**Front-end**

The front-end uses AlpineJS for reactivity and DaisyUI for the components. Aside from that, everything else is just raw HTML and JavaScript.

The root directory sends over `index.html` which in turn makes the request for `index.js`. `index.js` is used as an ES Module and also requests the other modules `api.js`, `config.js`, and `helpers.js`.

- `api.js`: Contains a wrapper function for HTTP requests which sends and accepts only `application/json`.
- `config.js`: Stores the tabs as well as their corresponding API routes.
- `helpers.js`: Utility functions either called inside `index.js` or `index.html`
- `index.js`: Where the UI state and necessary functions are stored. Used for dynamically swapping out page contents.

Libraries AlpineJS, DaisyUI, and TailwindCSS are loaded as CDNs.

---

## References

- https://fastify.dev/docs/latest/Guides/Getting-Started/
- https://www.youtube.com/watch?v=Hej48pi_lOc
