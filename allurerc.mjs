// One report for every kind of check, with the history of the last runs. `.github/workflows/reports.yml` publishes it.
import { defineConfig } from 'allure'

export default defineConfig({
  name: 'www.maoudia.com',
  output: './reports/allure',
  historyPath: './reports/allure-history.jsonl',
  appendHistory: true,
  historyLimit: 30,
  plugins: {
    awesome: { options: { reportName: 'www.maoudia.com, quality', groupBy: ['parentSuite', 'suite'] } },
  },
})
