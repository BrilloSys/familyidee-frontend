import { Activity, BookOpen, FileUp, GitBranch, History, LayoutDashboard, ListFilter, ShieldCheck, Users } from 'lucide-vue-next'
import { useOfficeAccess } from '~/composables/useOfficeAccess'

const sections = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, permission: 'office.overview' },
  { id: 'users', label: 'User accounts', icon: Users, permission: 'office.users' },
  { id: 'roles', label: 'Roles and permissions', icon: ShieldCheck, permission: 'office.roles' },
  { id: 'lookups', label: 'Lookups', icon: ListFilter, permission: 'office.lookups' },
  { id: 'catalogs', label: 'Reference catalogs', icon: BookOpen, permission: 'office.lookups' },
  { id: 'trees', label: 'Family trees', icon: GitBranch, permission: 'office.trees' },
  { id: 'documents', label: 'Documents', icon: FileUp, permission: 'office.documents' },
  { id: 'audit', label: 'Audit logs', icon: History, permission: 'office.audit' },
  { id: 'system', label: 'System', icon: Activity, permission: 'office.system' },
] as const

export function useOfficeNavigation() {
  const route = useRoute()
  const access = useOfficeAccess()
  const navigation = computed(() => sections.filter(item =>
    access.data.value?.permissions.includes(item.permission) ||
    (access.data.value?.isConsultant === true && (item.id === 'overview' || item.id === 'trees')) ||
    (item.id === 'users' && access.data.value?.canImpersonate === true)))
  const requestedSection = computed(() => sections.find(item => item.id === (route.meta.officeSection ?? route.query.section)))
  const activeSection = computed(() => {
    const requested = requestedSection.value
    return requested
      ? navigation.value.find(item => item.id === requested.id)?.id
      : navigation.value[0]?.id
  })
  return { access, navigation, requestedSection, activeSection }
}
