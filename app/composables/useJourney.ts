export const useRoles = () => {
  const { lang } = useSite()
  return useAsyncData(`journey-${lang.value}`, () =>
    queryCollection('journey').where('path', 'LIKE', `/journey/${lang.value}/%`).order('stem', 'ASC').all(),
  )
}
export type RolePage = NonNullable<Awaited<ReturnType<typeof useRoles>>['data']['value']>[number]
export const roleId = (path: string) => path.split('/').pop()!
