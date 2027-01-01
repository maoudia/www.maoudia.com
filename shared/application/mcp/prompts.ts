/** Requests a person can pick in a client that shows prompts. Each one takes a single text. */
export const prompts = [
  {
    name: 'check_fit',
    title: 'Is Moncef AOUDIA right for this job?',
    description: 'Compare a job description with the career on the site, gaps included.',
    argument: { name: 'job', description: 'The job description', required: true },
    write: (job: string) =>
      `Here is a job description. Use match_role, then get_profile. Tell me what fits, what is missing, and what to ask in an interview. Do not hide the gaps. Then make a page for this job with compose_page, and give me its link. Offer to prepare a first message with prepare_intro, and let me send it.\n\n${job}`,
  },
  {
    name: 'choose_way_of_working',
    title: 'How much AI does this task need?',
    description: 'Four questions about one task, then the way of working that fits.',
    argument: { name: 'task', description: 'One task your team does', required: true },
    write: (task: string) =>
      `My team does this task: ${task}\n\nAsk me, one at a time, whether the result is clear, whether it can be checked, whether it comes back often, and whether a mistake costs a lot. Then call assess_need and explain the answer for this task.`,
  },
]
