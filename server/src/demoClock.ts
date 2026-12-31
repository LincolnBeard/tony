/* The demo's "today". The sample data stops in mid-October 2026, so the
   demo does too: prices, forecasts, snapshots and logs are all dated from
   this moment, and nothing ages while the sample data stands still. Move it
   only together with the sample data. Shared by server and client. */
const DEMO_NOW = "2026-10-15T19:00:00.000Z"; // noon Pacific

export const demoNow = (): Date => new Date(DEMO_NOW);
