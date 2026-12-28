// The career in the JSON Resume format, for the tools that read it: https://jsonresume.org/schema
export default defineEventHandler(async (event) => {
  const roles = (await allRoles(event)).filter((role) => role.lang === 'en').reverse()
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: 'Moncef AOUDIA',
      label: text.en.role,
      email: site.email,
      url: site.url,
      image: `${site.url}/images/moncef.webp`,
      summary: text.en.intro,
      location: { city: 'Lille', countryCode: 'FR' },
      profiles: [
        { network: 'GitHub', username: 'aoudiamoncef', url: site.github },
        { network: 'LinkedIn', url: site.linkedin },
      ],
    },
    work: roles.map((role) => ({
      name: role.company,
      position: role.title,
      startDate: role.start,
      ...(role.end && { endDate: role.end }),
      summary: role.summary,
      keywords: role.stack,
      url: role.url,
    })),
    skills: [...new Set(roles.flatMap((role) => role.stack))].map((name) => ({ name })),
    education: [
      {
        institution: 'Université de Lille',
        area: 'Computer science, E-Services',
        studyType: 'Master',
        endDate: '2018',
      },
    ],
    certificates: certs.map(({ name, by, date, to }) => ({ name, issuer: by, date, url: to })),
    languages: [
      { language: 'French', fluency: 'Native' },
      { language: 'English', fluency: 'Upper intermediate' },
    ],
  }
})
