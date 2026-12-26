/** The client of a mission comes first, then the company that sent me there. */
const COMPANIES = ['nordnet', 'zenika', 'massa', 'adeo', 'maidaf', 'retroboard', 'lmkit']
export const companyMarks = (role: { title: string, company: string }) => COMPANIES.filter((name) => `${role.title} ${role.company}`.toLowerCase().includes(name))
