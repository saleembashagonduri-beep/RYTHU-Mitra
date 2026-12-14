import { useEffect, useState } from 'react'
import { api, UserProfile } from './api/client'
import { adminNav, farmerNav, Icon, IconName, Logo, PageId } from './components/Icons'
import { AdminPage } from './pages/AdminPages'
import {
  AssistantPage,
  CalendarPage,
  CommunityPage,
  CropDetails,
  DashboardHome,
  DiseasePage,
  GenericModule,
  MarketsPage,
  ProfilePage,
  SoilPage,
  WeatherPage,
} from './pages/FarmerPages'
import { AuthPage, Footer, Home, MarketingPage, Onboarding, PublicHeader } from './pages/PublicAndAuth'

function Sidebar({
  page,
  go,
  admin,
  user,
}: {
  page: PageId
  go: (p: PageId) => void
  admin: boolean
  user: UserProfile | null
}) {
  return (
    <aside className="sidebar">
      <button className="logo-button" onClick={() => go('home')}><Logo dark /></button>
      <nav>
        <small>{admin ? 'ADMINISTRATION' : 'FARM INTELLIGENCE'}</small>
        {(admin ? adminNav : farmerNav).map(([label, id, icon]) => (
          <button key={id} className={page === id ? 'active' : ''} onClick={() => go(id)}>
            <Icon name={icon} />
            <span>{label}</span>
            {id === 'assistant' && <i>AI</i>}
          </button>
        ))}
      </nav>
      <div className="sidebar-upgrade">
        <Icon name={admin ? 'shield' : 'spark'} />
        <b>{admin ? 'System healthy' : 'Mitra Pro'}</b>
        <span>{admin ? 'All services operational' : 'Unlock deeper farm insights'}</span>
        <button onClick={() => go(admin ? 'dashboard' : 'admin')}>
          {admin ? 'Farmer view' : 'Admin portal'}
        </button>
      </div>
      <button className="user-mini" onClick={() => go('profile')}>
        <span>{user?.initials || 'AR'}</span>
        <div>
          <b>{user?.full_name || 'Arjun Reddy'}</b>
          <small>{admin ? 'Administrator' : user?.primary_farm_name || 'Green Valley Farm'}</small>
        </div>
        <i>•••</i>
      </button>
    </aside>
  )
}

function PageBody({
  page,
  go,
  user,
  onUserUpdated,
  selectedCropId,
  onSelectCrop,
  notify,
  onNotificationsChanged,
}: {
  page: PageId
  go: (p: PageId) => void
  user: UserProfile | null
  onUserUpdated: (u: UserProfile) => void
  selectedCropId: number
  onSelectCrop: (id: number) => void
  notify: (msg: string) => void
  onNotificationsChanged: () => void
}) {
  if (page === 'dashboard') return <DashboardHome go={go} notify={notify} />
  if (['farms', 'crops', 'schemes', 'knowledge', 'notifications'].includes(page)) {
    return (
      <GenericModule
        page={page}
        go={go}
        onSelectCrop={onSelectCrop}
        notify={notify}
        onNotificationsChanged={onNotificationsChanged}
      />
    )
  }
  if (page === 'weather') return <WeatherPage notify={notify} />
  if (page === 'disease') return <DiseasePage notify={notify} />
  if (page === 'markets') return <MarketsPage notify={notify} />
  if (page === 'assistant') return <AssistantPage notify={notify} />
  if (page === 'soil') return <SoilPage notify={notify} />
  if (page === 'crop-details') return <CropDetails cropId={selectedCropId} go={go} notify={notify} />
  if (page === 'calendar') return <CalendarPage notify={notify} />
  if (page === 'community') return <CommunityPage user={user} notify={notify} />
  if (page === 'profile') return <ProfilePage user={user} onUserUpdated={onUserUpdated} go={go} notify={notify} />
  if (['admin', 'users', 'content', 'analytics'].includes(page)) return <AdminPage page={page} notify={notify} />
  return <DashboardHome go={go} notify={notify} />
}

function DashboardShell({
  page,
  go,
  user,
  onUserUpdated,
  notify,
}: {
  page: PageId
  go: (p: PageId) => void
  user: UserProfile | null
  onUserUpdated: (u: UserProfile) => void
  notify: (msg: string) => void
}) {
  const [navOpen, setNavOpen] = useState(false)
  const [selectedCropId, setSelectedCropId] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [unreadCount, setUnreadCount] = useState(3)
  const admin = ['admin', 'users', 'content', 'analytics'].includes(page)

  const refreshNotifBadge = () => {
    api.notifications().then((r) => setUnreadCount(r.unread_count)).catch(() => {})
  }

  useEffect(() => {
    refreshNotifBadge()
  }, [page])

  const handleGlobalSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || !searchQuery.trim()) return
    const q = searchQuery.toLowerCase()
    if (q.includes('rice') || q.includes('cotton') || q.includes('crop')) go('crops')
    else if (q.includes('farm') || q.includes('valley')) go('farms')
    else if (q.includes('weather') || q.includes('rain')) go('weather')
    else if (q.includes('market') || q.includes('price')) go('markets')
    else if (q.includes('soil') || q.includes('ph')) go('soil')
    else if (q.includes('disease') || q.includes('scan')) go('disease')
    else go('assistant')
    setSearchQuery('')
  }

  const handleLangChange = async (lang: string) => {
    try {
      const res = await api.updateProfile({ preferred_language: lang })
      onUserUpdated(res.user)
      notify(`Language switched to ${lang}`)
    } catch {
      notify(`Language set to ${lang}`)
    }
  }

  return (
    <div className="app-shell">
      <div className={navOpen ? 'sidebar-wrap open' : 'sidebar-wrap'}>
        <Sidebar page={page} go={(p) => { go(p); setNavOpen(false) }} admin={admin} user={user} />
      </div>
      <main className="app-main">
        <header className="app-topbar">
          <button className="mobile-menu" onClick={() => setNavOpen(!navOpen)}><Icon name="menu" /></button>
          <div className="global-search">
            <Icon name="search" size={17} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleGlobalSearch}
              placeholder="Search farms, crops, or ask Mitra..."
            />
            <kbd>⌘ K</kbd>
          </div>
          <div>
            <select
              className="language"
              value={user?.preferred_language || 'English'}
              onChange={(e) => handleLangChange(e.target.value)}
              aria-label="Language"
            >
              <option value="English">EN</option>
              <option value="తెలుగు">TE</option>
              <option value="हिन्दी">HI</option>
              <option value="Kiswahili">SW</option>
            </select>
            <button className="icon-button" onClick={() => go('notifications')} aria-label="Notifications">
              <Icon name="bell" />
              {unreadCount > 0 && <span />}
            </button>
            <div className="top-avatar" onClick={() => go('profile')} style={{ cursor: 'pointer' }}>
              {user?.initials || 'AR'}
            </div>
          </div>
        </header>

        <div className="page-content">
          <PageBody
            page={page}
            go={go}
            user={user}
            onUserUpdated={onUserUpdated}
            selectedCropId={selectedCropId}
            onSelectCrop={setSelectedCropId}
            notify={notify}
            onNotificationsChanged={refreshNotifBadge}
          />
        </div>

        <nav className="mobile-bottom">
          {[
            ['dashboard', 'grid'],
            ['farms', 'farm'],
            ['assistant', 'spark'],
            ['weather', 'cloud'],
            ['profile', 'people'],
          ].map(([id, icon]) => (
            <button className={page === id ? 'active' : ''} key={id} onClick={() => go(id as PageId)}>
              <Icon name={icon as IconName} />
              <span>{id === 'dashboard' ? 'Home' : id}</span>
            </button>
          ))}
        </nav>
      </main>
    </div>
  )
}

export default function App() {
  const initial = (window.location.hash.replace('#/', '') || 'home') as PageId
  const [page, setPage] = useState<PageId>(initial)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [toast, setToast] = useState('')

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3200)
  }

  const go = (p: PageId) => {
    setPage(p)
    window.location.hash = `/${p}`
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    const handler = () => setPage((window.location.hash.replace('#/', '') || 'home') as PageId)
    window.addEventListener('hashchange', handler)
    api.me().then((r) => setUser(r.user)).catch(() => {})
    return () => window.removeEventListener('hashchange', handler)
  }, [])

  const publicPage = ['home', 'about', 'features', 'contact'].includes(page)

  return (
    <>
      {['login', 'register'].includes(page) ? (
        <AuthPage page={page} go={go} onAuth={setUser} />
      ) : page === 'onboarding' ? (
        <Onboarding go={go} user={user} onUserUpdated={setUser} />
      ) : !publicPage ? (
        <DashboardShell page={page} go={go} user={user} onUserUpdated={setUser} notify={notify} />
      ) : (
        <div className="site">
          <PublicHeader page={page} go={go} />
          {page === 'home' ? <Home go={go} /> : <MarketingPage page={page} go={go} />}
          <Footer go={go} />
        </div>
      )}
      {toast && <div className="rm-toast">{toast}</div>}
    </>
  )
}
