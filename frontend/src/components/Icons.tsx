import React from 'react'

export type PageId =
  | 'home' | 'about' | 'features' | 'contact' | 'login' | 'register' | 'onboarding'
  | 'dashboard' | 'farms' | 'crops' | 'crop-details' | 'disease' | 'weather'
  | 'markets' | 'soil' | 'assistant' | 'calendar' | 'notifications' | 'community'
  | 'profile' | 'schemes' | 'knowledge' | 'admin' | 'users' | 'content' | 'analytics'

export type IconName =
  | 'leaf' | 'grid' | 'farm' | 'sprout' | 'scan' | 'cloud' | 'chart' | 'soil'
  | 'spark' | 'calendar' | 'bell' | 'people' | 'book' | 'shield' | 'search'
  | 'arrow' | 'plus' | 'menu' | 'close' | 'check' | 'pin' | 'droplet' | 'wind'

const paths: Record<IconName, React.ReactNode> = {
  leaf: <><path d="M20 4C12 4 5 8 5 15c0 2 1 4 3 5 1-5 4-8 9-11-4 4-6 8-7 12h2c1-3 3-5 5-7 3-3 3-7 3-10Z" /><path d="M8 20c-2-1-4-3-4-6" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
  farm: <><path d="M3 21V10l9-6 9 6v11" /><path d="M7 21v-7h10v7M3 10h18M9 14v7" /></>,
  sprout: <><path d="M12 22V10M12 15c-5 0-8-3-8-7 5 0 8 2 8 7ZM12 11c0-4 3-7 8-7 0 4-3 7-8 7Z" /></>,
  scan: <><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><path d="M8 14c3-1 5-4 5-7 3 2 4 5 2 8-2 3-5 3-7 2-1-1-1-2 0-3Z" /></>,
  cloud: <><path d="M17 18H7a4 4 0 1 1 1-8 6 6 0 0 1 11 3 3 3 0 0 1-2 5Z" /><path d="m8 21 1-2m4 2 1-2" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /><path d="m4 7 5-3 6 5 5-6" /></>,
  soil: <><path d="M3 9c4-2 7 2 11 0 3-2 5-1 7 0M3 14c4-2 7 2 11 0 3-2 5-1 7 0M3 19c4-2 7 2 11 0 3-2 5-1 7 0" /><path d="M12 8V3m0 0c-3 0-5 1-5 4 3 0 5-1 5-4Zm0 2c3 0 5-1 5-4-3 0-5 1-5 4Z" /></>,
  spark: <><path d="m12 3 1.4 4.1L17 9l-3.6 1.9L12 15l-1.4-4.1L7 9l3.6-1.9L12 3Z" /><path d="m5 14 .8 2.2L8 17l-2.2.8L5 20l-.8-2.2L2 17l2.2-.8L5 14Zm14-2 .7 1.8 1.8.7-1.8.7L19 17l-.7-1.8-1.8-.7 1.8-.7L19 12Z" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /></>,
  people: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-4M16 3a4 4 0 0 1 0 8" /></>,
  book: <><path d="M4 19a2 2 0 0 1 2-2h14V3H6a2 2 0 0 0-2 2v14Z" /><path d="M6 17h14v4H6a2 2 0 1 1 0-4Z" /></>,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm-3-10 2 2 4-5" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12 4 4L19 6" />,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2" /></>,
  droplet: <path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13Z" />,
  wind: <path d="M3 8h10c3 0 3-4 0-4M3 12h16c3 0 3-4 0-4M3 16h10c3 0 3 4 0 4" />,
}

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

export const publicNav: [string, PageId][] = [
  ['Home', 'home'],
  ['About', 'about'],
  ['Features', 'features'],
  ['Contact', 'contact'],
]

export const farmerNav: [string, PageId, IconName][] = [
  ['Overview', 'dashboard', 'grid'],
  ['My Farm', 'farms', 'farm'],
  ['Crop Management', 'crops', 'sprout'],
  ['Disease Detection', 'disease', 'scan'],
  ['Smart Weather', 'weather', 'cloud'],
  ['Market Prices', 'markets', 'chart'],
  ['Soil Health', 'soil', 'soil'],
  ['AI Assistant', 'assistant', 'spark'],
  ['Farming Calendar', 'calendar', 'calendar'],
  ['Community', 'community', 'people'],
  ['Knowledge Center', 'knowledge', 'book'],
  ['Government Schemes', 'schemes', 'shield'],
]

export const adminNav: [string, PageId, IconName][] = [
  ['Admin Overview', 'admin', 'grid'],
  ['User Management', 'users', 'people'],
  ['Content Management', 'content', 'book'],
  ['Platform Analytics', 'analytics', 'chart'],
]

export const pageInfo: Record<PageId, { title: string; subtitle: string }> = {
  home: { title: 'Empowering Farmers. Growing a Smarter World.', subtitle: '' },
  about: { title: 'Technology rooted in purpose', subtitle: 'Building a resilient agricultural future for every farmer, everywhere.' },
  features: { title: 'Intelligence for every acre', subtitle: 'One connected platform to understand, manage, and grow your farm.' },
  contact: { title: 'Let’s grow together', subtitle: 'Our global agriculture support team is ready to help.' },
  login: { title: 'Welcome back', subtitle: 'Sign in to continue to your farm intelligence center.' },
  register: { title: 'Create your account', subtitle: 'Join over 2.4 million farmers growing smarter.' },
  onboarding: { title: 'Set up your farm', subtitle: 'Tell us a little about your operation for tailored insights.' },
  dashboard: { title: 'Good morning, Arjun', subtitle: 'Here’s what is happening across your farms today.' },
  farms: { title: 'My Farms', subtitle: 'Monitor and manage your agricultural operations.' },
  crops: { title: 'Crop Management', subtitle: 'Track every crop from planting through harvest.' },
  'crop-details': { title: 'Basmati Rice', subtitle: 'North Field · 14.2 hectares · Planted Jun 14' },
  disease: { title: 'AI Disease Detection', subtitle: 'Identify crop stress and disease in seconds.' },
  weather: { title: 'Smart Weather', subtitle: 'Hyperlocal forecasts designed for farming decisions.' },
  markets: { title: 'Global Market Prices', subtitle: 'Real-time crop intelligence across 42 countries.' },
  soil: { title: 'Soil Health', subtitle: 'Understand the foundation of every healthy harvest.' },
  assistant: { title: 'Mitra AI Assistant', subtitle: 'Your personal agronomist, available around the clock.' },
  calendar: { title: 'Farming Calendar', subtitle: 'Plan and manage every field activity.' },
  notifications: { title: 'Notifications', subtitle: 'Important updates across your farm and markets.' },
  community: { title: 'Farmer Community', subtitle: 'Learn and share with growers around the world.' },
  profile: { title: 'Farmer Profile', subtitle: 'Your farming identity and community contributions.' },
  schemes: { title: 'Government Schemes', subtitle: 'Discover subsidies, loans, and support you qualify for.' },
  knowledge: { title: 'Knowledge Center', subtitle: 'Practical expertise for better farming.' },
  admin: { title: 'Platform Overview', subtitle: 'Global operations and ecosystem health.' },
  users: { title: 'User Management', subtitle: 'Manage farmers, experts, and organizations.' },
  content: { title: 'Content Management', subtitle: 'Publish and moderate trusted agricultural information.' },
  analytics: { title: 'Platform Analytics', subtitle: 'Understand growth, engagement, and product impact.' },
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <div className="logo">
      <span className="logo-mark"><Icon name="leaf" size={20} /></span>
      <span className={dark ? 'text-white' : ''}>RYTHU <b>MITRA</b></span>
    </div>
  )
}

export function Button({
  children,
  variant = 'primary',
  onClick,
  icon,
  type = 'button',
  disabled = false,
}: {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  onClick?: () => void
  icon?: IconName
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
}) {
  return (
    <button type={type} className={`btn btn-${variant}`} onClick={onClick} disabled={disabled}>
      {children}
      {icon && <Icon name={icon} size={17} />}
    </button>
  )
}

export function PageHeader({
  page,
  action,
  titleOverride,
  subtitleOverride,
}: {
  page: PageId
  action?: React.ReactNode
  titleOverride?: string
  subtitleOverride?: string
}) {
  return (
    <div className="page-header">
      <div>
        <h1>{titleOverride || pageInfo[page].title}</h1>
        <p>{subtitleOverride || pageInfo[page].subtitle}</p>
      </div>
      {action}
    </div>
  )
}

export function MetricCard({
  icon,
  label,
  value,
  note,
  tone = '',
}: {
  icon: IconName
  label: string
  value: string
  note: string
  tone?: string
}) {
  return (
    <article className={`metric-card ${tone}`}>
      <div className="metric-icon"><Icon name={icon} /></div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}

export function PanelTitle({ title, link, onClick }: { title: string; link: string; onClick?: () => void }) {
  return (
    <div className="panel-title">
      <h3>{title}</h3>
      <button type="button" onClick={onClick}>
        {link} <Icon name="arrow" size={14} />
      </button>
    </div>
  )
}
