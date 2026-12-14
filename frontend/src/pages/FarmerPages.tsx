import React, { useEffect, useRef, useState } from 'react'
import {
  api,
  CalendarActivityItem,
  CommunityPostItem,
  ConversationItem,
  CropItem,
  DiseaseScanItem,
  FarmItem,
  setAuthToken,
  SoilSampleItem,
  UserProfile,
  WeatherData,
} from '../api/client'
import { Button, Icon, IconName, MetricCard, PageHeader, PageId, PanelTitle } from '../components/Icons'
import { Modal } from '../components/Modal'

export function DashboardHome({
  go,
  notify,
}: {
  go: (p: PageId) => void
  notify: (msg: string) => void
}) {
  const [data, setData] = useState<any>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('irrigate')
  const [fieldName, setFieldName] = useState('North Field')
  const [date, setDate] = useState('2026-06-18')
  const [time, setTime] = useState('5:30 PM')

  const load = () => api.dashboard().then(setData).catch(() => {})
  useEffect(() => { load() }, [])

  const submitActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    await api.createActivity({ title, category, field_name: fieldName, activity_date: date, activity_time: time })
    setTitle('')
    setModalOpen(false)
    notify('Activity added to your farming calendar')
    load()
  }

  const wb = data?.weather_banner || {
    field: 'NORTH FIELD',
    temp_c: 28,
    condition: 'Clear skies',
    feels_like_c: 30,
    humidity_pct: 64,
    wind_kmh: 12,
    rain_chance_pct: 20,
    advice_title: 'Good day for irrigation',
    advice_window: 'Best window: 5:30–7:00 PM',
  }
  const kpis = data?.kpis || {
    total_area_ha: 28.4,
    farms_count: 3,
    active_crops_count: 3,
    healthy_crops_count: 2,
    expected_harvest_t: 86.2,
    harvest_delta: '+12.4% vs. last season',
    crop_health_pct: 92,
  }
  const hb = data?.health_breakdown || { overall_pct: 92, healthy_ha: 22.8, attention_ha: 4.2, risk_ha: 1.4 }
  const markets = data?.market_highlights || [
    { crop_name: 'Basmati Rice', market_name: 'Warangal APMC', price_display: '₹3,240 / q', change_pct: 4.2 },
    { crop_name: 'Cotton', market_name: 'Karimnagar Market', price_display: '₹7,180 / q', change_pct: 1.8 },
    { crop_name: 'Maize', market_name: 'Jangaon APMC', price_display: '₹2,120 / q', change_pct: -0.6 },
  ]
  const activities = data?.recent_activities || [
    { category: 'droplet', title: 'Irrigation completed', subtitle: 'North Field · Today, 6:30 AM' },
    { category: 'scan-event', title: 'AI scan completed', subtitle: 'Cotton · Healthy · Yesterday' },
    { category: 'fertilize', title: 'Fertilizer applied', subtitle: 'East Field · 2 days ago' },
  ]

  return (
    <>
      <PageHeader
        page="dashboard"
        titleOverride={`Good morning, ${data?.greeting_name || 'Arjun'}`}
        action={<Button icon="plus" onClick={() => setModalOpen(true)}>Add activity</Button>}
      />
      <div className="weather-banner">
        <div>
          <span className="eyebrow light">TODAY · {wb.field}</span>
          <strong>{wb.temp_c}°</strong>
          <p>{wb.condition} · Feels like {wb.feels_like_c}°</p>
        </div>
        <div className="weather-details">
          {[
            ['droplet', 'Humidity', `${wb.humidity_pct}%`],
            ['wind', 'Wind', `${wb.wind_kmh} km/h`],
            ['cloud', 'Rainfall', `${wb.rain_chance_pct}%`],
          ].map(([i, l, v]) => (
            <div key={l}><Icon name={i as IconName} /><span>{l}<b>{v}</b></span></div>
          ))}
        </div>
        <div className="weather-advice">
          <Icon name="spark" />
          <p><b>{wb.advice_title}</b><span>{wb.advice_window}</span></p>
          <button onClick={() => go('weather')}>View forecast <Icon name="arrow" size={15} /></button>
        </div>
      </div>

      <div className="metrics-grid">
        <MetricCard icon="farm" label="Total farm area" value={`${kpis.total_area_ha} ha`} note={`Across ${kpis.farms_count} farms`} />
        <MetricCard icon="sprout" label="Active crops" value={String(kpis.active_crops_count)} note={`${kpis.healthy_crops_count} in healthy condition`} tone="green" />
        <MetricCard icon="chart" label="Expected harvest" value={`${kpis.expected_harvest_t} t`} note={kpis.harvest_delta} tone="blue" />
        <MetricCard icon="scan" label="Crop health" value={`${kpis.crop_health_pct}%`} note="Excellent overall" tone="yellow" />
      </div>

      <div className="dashboard-grid">
        <section className="panel crop-health">
          <PanelTitle title="Crop health overview" link="View all crops" onClick={() => go('crops')} />
          <div className="health-chart">
            <div className="donut"><span><b>{hb.overall_pct}%</b>Healthy</span></div>
            <div className="legend">
              <span><i className="healthy" />Healthy <b>{hb.healthy_ha} ha</b></span>
              <span><i className="watch" />Needs attention <b>{hb.attention_ha} ha</b></span>
              <span><i className="risk" />At risk <b>{hb.risk_ha} ha</b></span>
            </div>
          </div>
        </section>

        <section className="panel prices">
          <PanelTitle title="Market prices" link="View markets" onClick={() => go('markets')} />
          {markets.map((m: any) => {
            const pctStr = m.change_pct >= 0 ? `+${m.change_pct.toFixed(1)}%` : `−${Math.abs(m.change_pct).toFixed(1)}%`
            return (
              <div className="price-row" key={m.crop_name}>
                <span className="crop-thumb"><Icon name="sprout" /></span>
                <p><b>{m.crop_name}</b><small>{m.market_name}</small></p>
                <strong>{m.price_display}<i className={m.change_pct < 0 ? 'down' : ''}>{pctStr}</i></strong>
              </div>
            )
          })}
        </section>

        <section className="panel activity-panel">
          <PanelTitle title="Recent activity" link="View calendar" onClick={() => go('calendar')} />
          {activities.map((a: any, idx: number) => (
            <div className="activity" key={a.id || idx}>
              <span><Icon name={a.category === 'scan-event' ? 'scan' : a.category === 'fertilize' ? 'sprout' : 'droplet'} /></span>
              <p><b>{a.title}</b><small>{a.subtitle}</small></p>
            </div>
          ))}
        </section>

        <section className="panel ai-recommend">
          <div className="recommend-orb"><Icon name="spark" /></div>
          <span className="tag">MITRA RECOMMENDS</span>
          <h3>{data?.recommendation?.title || 'Rain expected tomorrow evening'}</h3>
          <p>{data?.recommendation?.body || 'Consider postponing fertilizer application in North Field until Thursday morning.'}</p>
          <button onClick={() => go('assistant')}>Ask Mitra for details <Icon name="arrow" size={15} /></button>
        </section>
      </div>

      <Modal open={modalOpen} title="Add field activity" onClose={() => setModalOpen(false)}>
        <form onSubmit={submitActivity}>
          <label className="field"><span>Activity title</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Evening drip irrigation" required /></label>
          <div className="two-col">
            <label className="field">
              <span>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="irrigate">Irrigation</option>
                <option value="fertilize">Fertilizer</option>
                <option value="scan-event">Crop scan</option>
                <option value="harvest">Harvest</option>
              </select>
            </label>
            <label className="field"><span>Field</span><input value={fieldName} onChange={(e) => setFieldName(e.target.value)} /></label>
          </div>
          <div className="two-col">
            <label className="field"><span>Date</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className="field"><span>Time</span><input value={time} onChange={(e) => setTime(e.target.value)} /></label>
          </div>
          <div className="rm-modal-actions">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save activity</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export function GenericModule({
  page,
  go,
  onSelectCrop,
  notify,
  onNotificationsChanged,
}: {
  page: PageId
  go: (p: PageId) => void
  onSelectCrop: (id: number) => void
  notify: (msg: string) => void
  onNotificationsChanged: () => void
}) {
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [farms, setFarms] = useState<FarmItem[]>([])
  const [crops, setCrops] = useState<CropItem[]>([])
  const [schemes, setSchemes] = useState<any[]>([])
  const [schemeStats, setSchemeStats] = useState({ apps: 3, approved: 2 })
  const [articles, setArticles] = useState<any[]>([])
  const [notifs, setNotifs] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const [addModal, setAddModal] = useState(false)
  const [readArticle, setReadArticle] = useState<any | null>(null)
  const [formState, setFormState] = useState<any>({
    name: '',
    location: 'Warangal',
    area_ha: '5.0',
    farming_type: 'Mixed farming',
    field_name: 'North Field',
    growth_stage: 'Vegetative',
    expected_harvest_date: '26 Aug 2026',
  })

  const load = async () => {
    if (page === 'farms') {
      const r = await api.farms(q, statusFilter)
      setFarms(r.farms)
    } else if (page === 'crops') {
      const r = await api.crops(q, statusFilter)
      setCrops(r.crops)
    } else if (page === 'schemes') {
      const r = await api.schemes(q)
      setSchemes(r.schemes)
      setSchemeStats({ apps: r.applications_count, approved: r.approved_count })
    } else if (page === 'knowledge') {
      const r = await api.knowledge(q)
      setArticles(r.articles)
    } else if (page === 'notifications') {
      const r = await api.notifications()
      setNotifs(r.notifications)
      setUnreadCount(r.unread_count)
    }
  }

  useEffect(() => {
    setQ('')
    setStatusFilter('All')
  }, [page])

  useEffect(() => {
    load().catch(() => {})
  }, [page, q, statusFilter])

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (page === 'farms') {
      await api.createFarm({
        name: formState.name,
        location: formState.location,
        area_ha: parseFloat(formState.area_ha) || 5.0,
        farming_type: formState.farming_type,
      })
      notify(`Farm "${formState.name}" added`)
    } else if (page === 'crops') {
      await api.createCrop({
        name: formState.name,
        field_name: formState.field_name,
        area_ha: parseFloat(formState.area_ha) || 4.0,
        growth_stage: formState.growth_stage,
        expected_harvest_date: formState.expected_harvest_date,
      })
      notify(`Crop "${formState.name}" added`)
    }
    setAddModal(false)
    setFormState({ ...formState, name: '' })
    load()
  }

  const totalFarmArea = farms.reduce((s, f) => s + f.area_ha, 0).toFixed(1)
  const healthyCrops = crops.filter((c) => c.health_status === 'Healthy')
  const attnCrops = crops.filter((c) => c.health_status !== 'Healthy')

  const metrics: [IconName, string, string, string][] =
    page === 'farms'
      ? [
          ['farm', 'Total farms', String(farms.length), `${totalFarmArea} hectares`],
          ['pin', 'Locations', String(new Set(farms.map((f) => f.location)).size || 1), 'Across Telangana'],
          ['sprout', 'Active fields', String(farms.reduce((s, f) => s + f.active_fields, 0)), 'Tracked operations'],
          ['chart', 'Season yield', '86.2 t', '12% above target'],
        ]
      : page === 'crops'
      ? [
          ['sprout', 'Active crops', String(crops.length), 'Across all fields'],
          ['check', 'Healthy', String(healthyCrops.length), `${healthyCrops.reduce((s, c) => s + c.area_ha, 0).toFixed(1)} hectares`],
          ['bell', 'Need attention', String(attnCrops.length), `${attnCrops.reduce((s, c) => s + c.area_ha, 0).toFixed(1)} hectares`],
          ['calendar', 'Next harvest', `${crops[0]?.days_to_harvest || 18} days`, crops[0]?.name || 'Basmati Rice'],
        ]
      : page === 'schemes'
      ? [
          ['shield', 'Eligible schemes', String(schemes.length || 3), 'Based on your profile'],
          ['chart', 'Potential benefit', '₹1.8L', 'Annual combined'],
          ['book', 'Applications', String(schemeStats.apps), `${schemeStats.approved} approved`],
          ['bell', 'Closing soon', '1', 'Apply within 7 days'],
        ]
      : page === 'knowledge'
      ? [
          ['book', 'Expert articles', String(articles.length || 3), 'Verified resources'],
          ['people', 'Crop guides', '320', 'Across 48 crops'],
          ['spark', 'Video tutorials', '680', '18 languages'],
          ['bell', 'News updates', 'Daily', 'Localized for you'],
        ]
      : [
          ['bell', 'Unread', String(unreadCount), `${notifs.filter((n) => !n.is_read && n.priority === 'high').length} high priority`],
          ['cloud', 'Weather alerts', String(notifs.filter((n) => n.category.includes('Weather')).length), 'Rain expected'],
          ['scan', 'Crop alerts', String(notifs.filter((n) => n.category.includes('Crop')).length), 'Cotton field'],
          ['chart', 'Market updates', String(notifs.filter((n) => n.category.includes('Market')).length), 'Rice trending up'],
        ]

  const headerAction =
    page === 'farms' ? (
      <Button icon="plus" onClick={() => setAddModal(true)}>Add farm</Button>
    ) : page === 'crops' ? (
      <Button icon="plus" onClick={() => setAddModal(true)}>Add crop</Button>
    ) : page === 'notifications' ? (
      <Button variant="secondary" onClick={async () => { await api.markAllRead(); onNotificationsChanged(); load(); notify('All notifications marked read') }}>
        Mark all read
      </Button>
    ) : undefined

  return (
    <>
      <PageHeader page={page} action={headerAction} />
      <div className="metrics-grid">
        {metrics.map(([i, l, v, n]) => <MetricCard key={l} icon={i} label={l} value={v} note={n} />)}
      </div>

      {page !== 'notifications' && (
        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" size={17} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${page.replace('-', ' ')}...`} />
          </div>
          {(page === 'farms' || page === 'crops') && (
            <select className="rm-inline-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All statuses</option>
              <option value={page === 'farms' ? 'Active' : 'Healthy'}>{page === 'farms' ? 'Active' : 'Healthy'}</option>
              <option value="Attention">Attention</option>
            </select>
          )}
        </div>
      )}

      <section className="panel list-panel">
        {page === 'farms' && farms.map((f, i) => (
          <article key={f.id}>
            <div className={`list-visual v${i % 3}`}><Icon name="farm" size={28} /></div>
            <div>
              <h3>{f.name}</h3>
              <p>{f.location} · {f.area_ha} ha · {f.farming_type}</p>
              <div className="progress-track"><span style={{ width: `${f.progress_pct}%` }} /></div>
            </div>
            <span className="status-pill">{f.status}</span>
            <Icon name="arrow" />
          </article>
        ))}

        {page === 'crops' && crops.map((c, i) => (
          <article key={c.id} onClick={() => { onSelectCrop(c.id); go('crop-details') }}>
            <div className={`list-visual v${i % 3}`}><Icon name="sprout" size={28} /></div>
            <div>
              <h3>{c.name}</h3>
              <p>{c.growth_stage} · {c.growth_pct}% growth · {c.field_name} ({c.area_ha} ha)</p>
              <div className="progress-track"><span style={{ width: `${c.growth_pct}%` }} /></div>
            </div>
            <span className="status-pill">{c.health_status}</span>
            <Icon name="arrow" />
          </article>
        ))}

        {page === 'schemes' && schemes.map((s, i) => (
          <article key={s.id}>
            <div className={`list-visual v${i % 3}`}><Icon name="shield" size={28} /></div>
            <div>
              <h3>{s.title}</h3>
              <p>{s.provider} · {s.benefit_summary} · {s.deadline_label}</p>
              <div className="progress-track"><span style={{ width: s.application_status ? '100%' : '65%' }} /></div>
            </div>
            {s.application_status ? (
              <span className="status-pill">{s.application_status}</span>
            ) : (
              <Button
                variant="secondary"
                onClick={async () => {
                  await api.applyScheme(s.id)
                  notify(`Application submitted for ${s.title}`)
                  load()
                }}
              >
                Apply
              </Button>
            )}
            <Icon name="arrow" />
          </article>
        ))}

        {page === 'knowledge' && articles.map((a, i) => (
          <article key={a.id} onClick={() => setReadArticle(a)}>
            <div className={`list-visual v${i % 3}`}><Icon name="book" size={28} /></div>
            <div>
              <h3>{a.title}</h3>
              <p>{a.read_time} · {a.category} · By {a.author}</p>
              <div className="progress-track"><span style={{ width: `${85 - i * 12}%` }} /></div>
            </div>
            <span className="status-pill">{a.content_type}</span>
            <Icon name="arrow" />
          </article>
        ))}

        {page === 'notifications' && notifs.map((n, i) => (
          <article
            key={n.id}
            onClick={async () => {
              if (!n.is_read) {
                await api.markRead(n.id)
                onNotificationsChanged()
                load()
              }
            }}
          >
            <div className={`list-visual v${i % 3}`}><Icon name="bell" size={28} /></div>
            <div>
              <h3>{n.title}</h3>
              <p>{n.category} · {n.time_label} — {n.message}</p>
              <div className="progress-track"><span style={{ width: n.is_read ? '100%' : '35%' }} /></div>
            </div>
            <span className="status-pill">{n.is_read ? 'Read' : n.priority === 'high' ? 'High priority' : 'Unread'}</span>
            <Icon name="arrow" />
          </article>
        ))}
      </section>

      <Modal open={addModal} title={page === 'farms' ? 'Add new farm' : 'Add new crop'} onClose={() => setAddModal(false)}>
        <form onSubmit={handleAddSubmit}>
          <label className="field">
            <span>{page === 'farms' ? 'Farm name' : 'Crop name'}</span>
            <input value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} placeholder={page === 'farms' ? 'e.g. Lakeview Acres' : 'e.g. Turmeric'} required />
          </label>
          <div className="two-col">
            <label className="field">
              <span>{page === 'farms' ? 'District / Location' : 'Field name'}</span>
              <input
                value={page === 'farms' ? formState.location : formState.field_name}
                onChange={(e) => setFormState(page === 'farms' ? { ...formState, location: e.target.value } : { ...formState, field_name: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Area (hectares)</span>
              <input type="number" step="0.1" value={formState.area_ha} onChange={(e) => setFormState({ ...formState, area_ha: e.target.value })} />
            </label>
          </div>
          {page === 'farms' ? (
            <label className="field">
              <span>Farming type</span>
              <select value={formState.farming_type} onChange={(e) => setFormState({ ...formState, farming_type: e.target.value })}>
                <option value="Mixed farming">Mixed farming</option>
                <option value="Crop farming">Crop farming</option>
                <option value="Organic farming">Organic farming</option>
              </select>
            </label>
          ) : (
            <div className="two-col">
              <label className="field"><span>Growth stage</span><input value={formState.growth_stage} onChange={(e) => setFormState({ ...formState, growth_stage: e.target.value })} /></label>
              <label className="field"><span>Expected harvest</span><input value={formState.expected_harvest_date} onChange={(e) => setFormState({ ...formState, expected_harvest_date: e.target.value })} /></label>
            </div>
          )}
          <div className="rm-modal-actions">
            <Button variant="ghost" onClick={() => setAddModal(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!readArticle} title={readArticle?.title || ''} onClose={() => setReadArticle(null)}>
        {readArticle && (
          <div>
            <p style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 12 }}>
              {readArticle.category} · {readArticle.read_time} · By {readArticle.author}
            </p>
            <p style={{ lineHeight: 1.75, marginBottom: 12 }}>{readArticle.summary}</p>
            <p style={{ lineHeight: 1.75 }}>{readArticle.body}</p>
          </div>
        )}
      </Modal>
    </>
  )
}

export function WeatherPage({ notify }: { notify: (msg: string) => void }) {
  const [locations, setLocations] = useState<string[]>(['Warangal, India', 'Karimnagar, India'])
  const [selectedLoc, setSelectedLoc] = useState('Warangal, India')
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [show7Day, setShow7Day] = useState(false)

  useEffect(() => {
    api.weather(selectedLoc).then((r) => {
      if (r.locations?.length) setLocations(r.locations)
      if (r.weather) setWeather(r.weather)
    }).catch(() => {})
  }, [selectedLoc])

  const w = weather || {
    location: 'Warangal, India',
    date_label: 'Tuesday, 18 June',
    temp_c: 28,
    feels_like_c: 30,
    high_c: 32,
    low_c: 24,
    condition: 'Clear skies',
    humidity_pct: 64,
    wind_kmh: 12,
    wind_dir: 'From southeast',
    rain_chance_pct: 20,
    rain_mm: '0.4 mm expected',
    uv_index: '7 High',
    uv_note: 'Protection advised',
    sunrise: '5:38 AM',
    sunset: '6:48 PM',
    farming_score: 86,
    condition_rating: 'Excellent conditions',
    advisory_title: 'Plan irrigation for early evening',
    advisory_body: 'Low wind and moderate temperatures between 5:30–7:00 PM will reduce water loss by approximately 18%.',
    hourly: [
      { time: 'Now', temp: '28°', rain: '5%', icon: 'spark' },
      { time: '11 AM', temp: '29°', rain: '5%', icon: 'spark' },
      { time: '12 PM', temp: '30°', rain: '5%', icon: 'spark' },
      { time: '1 PM', temp: '31°', rain: '5%', icon: 'spark' },
      { time: '2 PM', temp: '32°', rain: '5%', icon: 'spark' },
      { time: '3 PM', temp: '31°', rain: '5%', icon: 'spark' },
      { time: '4 PM', temp: '30°', rain: '30%', icon: 'cloud' },
      { time: '5 PM', temp: '29°', rain: '30%', icon: 'cloud' },
    ],
    forecast_7d: [],
  }

  const addAdvisoryToCalendar = async () => {
    await api.createActivity({
      title: 'Early evening irrigation',
      category: 'irrigate',
      field_name: 'North Field',
      activity_date: '2026-06-18',
      activity_time: '5:30 PM',
      notes: w.advisory_body,
    })
    notify('Added early evening irrigation to your calendar')
  }

  return (
    <>
      <PageHeader
        page="weather"
        action={
          <select className="location-button" value={selectedLoc} onChange={(e) => setSelectedLoc(e.target.value)}>
            {locations.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
          </select>
        }
      />
      <section className="weather-main">
        <div>
          <span>{w.date_label}</span>
          <strong>{w.temp_c}°</strong>
          <h3>{w.condition}</h3>
          <p>Feels like {w.feels_like_c}° · High {w.high_c}° / Low {w.low_c}°</p>
          <div className="sun-line"><span /><i>Sunrise {w.sunrise}</i><i>Sunset {w.sunset}</i></div>
        </div>
        <div className="farm-score">
          <span>FARMING CONDITIONS</span>
          <div className="score-ring">{w.farming_score}<small>/100</small></div>
          <b>{w.condition_rating}</b>
          <p>Ideal for irrigation and field work</p>
        </div>
      </section>

      <div className="weather-metrics">
        {[
          ['droplet', 'Humidity', `${w.humidity_pct}%`, 'Comfortable'],
          ['wind', 'Wind speed', `${w.wind_kmh} km/h`, w.wind_dir],
          ['cloud', 'Rain chance', `${w.rain_chance_pct}%`, w.rain_mm],
          ['spark', 'UV index', w.uv_index, w.uv_note],
        ].map(([i, a, b, c]) => (
          <article key={a}><Icon name={i as IconName} /><span>{a}<b>{b}</b><small>{c}</small></span></article>
        ))}
      </div>

      <section className="panel forecast">
        <PanelTitle
          title={show7Day ? '7-day forecast' : 'Hourly forecast'}
          link={show7Day ? 'Hourly forecast' : '7-day forecast'}
          onClick={() => setShow7Day(!show7Day)}
        />
        <div>
          {!show7Day
            ? w.hourly.map((h, i) => (
                <span key={h.time} className={i === 0 ? 'active' : ''}>
                  <small>{h.time}</small>
                  <Icon name={(h.icon as IconName) || 'spark'} />
                  <b>{h.temp}</b>
                  <i>{h.rain}</i>
                </span>
              ))
            : w.forecast_7d.map((d, i) => (
                <span key={d.day} className={i === 0 ? 'active' : ''}>
                  <small>{d.day}</small>
                  <Icon name={parseInt(d.rain) > 40 ? 'cloud' : 'spark'} />
                  <b>{d.high}° / {d.low}°</b>
                  <i>{d.rain}</i>
                </span>
              ))}
        </div>
      </section>

      <section className="panel agri-alert">
        <Icon name="spark" />
        <div>
          <span>MITRA FARMING ADVISORY</span>
          <h3>{w.advisory_title}</h3>
          <p>{w.advisory_body}</p>
        </div>
        <Button variant="secondary" onClick={addAdvisoryToCalendar}>Add to calendar</Button>
      </section>
    </>
  )
}

export function DiseasePage({ notify }: { notify: (msg: string) => void }) {
  const [cropType, setCropType] = useState('Cotton')
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<DiseaseScanItem | null>(null)
  const [scans, setScans] = useState<DiseaseScanItem[]>([])
  const [historyOpen, setHistoryOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    api.diseaseScans().then((r) => setScans(r.scans)).catch(() => {})
  }, [])

  const runAnalysis = async (pickedFile?: File | null) => {
    setLoading(true)
    try {
      const res = await api.analyzeDisease(cropType, pickedFile ?? file)
      setResult(res.scan)
      setScans((prev) => [res.scan, ...prev])
      notify(`Scan complete: ${res.scan.disease_name}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PageHeader
        page="disease"
        action={<Button variant="secondary" onClick={() => setHistoryOpen(true)}>View previous reports ({scans.length})</Button>}
      />
      <div className="disease-layout">
        <section className="panel scan-panel">
          <div className="scan-head">
            <span className="step-badge">1</span>
            <div><h3>Upload a crop photo</h3><p>For best results, use a clear close-up of the affected area.</p></div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0] || null
              setFile(f)
              if (f) runAnalysis(f)
            }}
          />
          <div className={`upload-zone ${result || file ? 'analyzed' : ''}`} onClick={() => fileRef.current?.click()}>
            {result || file ? (
              <>
                <div className="diagnostic-leaf"><Icon name="leaf" size={100} /><span /></div>
                <b>{file?.name || result?.image_filename}</b>
                <small>{result?.file_size_label || 'Ready'} · Analyzed for {cropType}</small>
              </>
            ) : (
              <>
                <span><Icon name="scan" size={28} /></span>
                <b>Drop your image here</b>
                <p>or click to browse your device</p>
                <small>JPG, PNG or HEIC · Max 10 MB</small>
              </>
            )}
          </div>
          <div className="scan-actions">
            <label className="field">
              <span>Crop type</span>
              <select value={cropType} onChange={(e) => setCropType(e.target.value)}>
                <option value="Cotton">Cotton</option>
                <option value="Rice">Rice</option>
                <option value="Maize">Maize</option>
                <option value="Wheat">Wheat</option>
                <option value="Vegetables">Vegetables</option>
              </select>
            </label>
            <Button onClick={() => runAnalysis()} icon="spark" disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze with Mitra AI'}
            </Button>
          </div>
        </section>

        <section className={`panel result-panel ${result ? 'visible' : ''}`}>
          {result ? (
            <>
              <span className="tag">ANALYSIS COMPLETE · {result.crop_type.toUpperCase()}</span>
              <div className="result-title">
                <div><h2>{result.disease_name}</h2><p>{result.disease_category} · {result.severity} severity</p></div>
                <div className="confidence"><b>{result.confidence_pct}%</b><span>Confidence</span></div>
              </div>
              <div className="severity"><span /><div><b>{result.severity} attention needed</b><p>{result.status_summary}</p></div></div>
              {[
                ['Symptoms', result.symptoms],
                ['Recommended treatment', result.treatment],
                ['Prevention', result.prevention],
              ].map(([a, b]) => (
                <div className="result-block" key={a}><b>{a}</b><p>{b}</p></div>
              ))}
            </>
          ) : (
            <div className="empty-result">
              <Icon name="spark" size={34} />
              <h3>Your diagnosis will appear here</h3>
              <p>Upload a photo and let Mitra AI analyze crop health in seconds.</p>
            </div>
          )}
        </section>
      </div>

      <Modal open={historyOpen} title="Previous disease scan reports" onClose={() => setHistoryOpen(false)}>
        <div className="list-panel" style={{ padding: 0 }}>
          {scans.map((s) => (
            <article key={s.id} onClick={() => { setResult(s); setCropType(s.crop_type); setHistoryOpen(false) }}>
              <div className="list-visual"><Icon name="scan" size={24} /></div>
              <div>
                <h3>{s.disease_name}</h3>
                <p>{s.crop_type} · {s.image_filename} · {s.confidence_pct}% confidence</p>
              </div>
              <span className="status-pill">{s.severity}</span>
              <Icon name="arrow" />
            </article>
          ))}
        </div>
      </Modal>
    </>
  )
}

export function MarketsPage({ notify }: { notify: (msg: string) => void }) {
  const [country, setCountry] = useState('India')
  const [currency, setCurrency] = useState('INR')
  const [data, setData] = useState<any>(null)
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertCrop, setAlertCrop] = useState('Basmati Rice')
  const [targetPrice, setTargetPrice] = useState('3400')

  const load = () => api.markets(country, currency).then(setData).catch(() => {})
  useEffect(() => { load() }, [country, currency])

  const prices = data?.prices || []
  const kpis = data?.kpis || { market_index: '1,284', index_note: '+2.8% today', crops_tracked: 48, nearby_markets: 12, alerts_count: 6, triggered_count: 2 }
  const sym = data?.currency_symbol || '₹'

  const saveAlert = async (e: React.FormEvent) => {
    e.preventDefault()
    await api.createPriceAlert({ crop_name: alertCrop, target_price: parseFloat(targetPrice) || 3400 })
    setAlertOpen(false)
    notify(`Price alert set for ${alertCrop}`)
    load()
  }

  return (
    <>
      <PageHeader
        page="markets"
        action={
          <div className="market-selects" style={{ display: 'flex', gap: 8 }}>
            <select className="rm-inline-select" value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="India">India</option>
              <option value="Kenya">Kenya</option>
              <option value="Brazil">Brazil</option>
              <option value="United States">United States</option>
            </select>
            <select className="rm-inline-select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="INR">INR ₹</option>
              <option value="USD">USD $</option>
              <option value="KES">KES KSh</option>
              <option value="BRL">BRL R$</option>
            </select>
          </div>
        }
      />
      <div className="metrics-grid">
        <MetricCard icon="chart" label="Market index" value={kpis.market_index} note={kpis.index_note} />
        <MetricCard icon="sprout" label="Crops tracked" value={String(kpis.crops_tracked)} note="Across 126 markets" />
        <MetricCard icon="pin" label="Nearby markets" value={String(kpis.nearby_markets)} note="Within 100 km" />
        <MetricCard icon="bell" label="Price alerts" value={String(kpis.alerts_count)} note={`${kpis.triggered_count} triggered today`} />
      </div>

      <div className="dashboard-grid markets-grid">
        <section className="panel wide">
          <PanelTitle title="Price movement" link="Set price alert" onClick={() => setAlertOpen(true)} />
          <div className="big-chart">
            <div className="chart-labels">
              <span>{sym}3,400</span><span>{sym}3,200</span><span>{sym}3,000</span><span>{sym}2,800</span>
            </div>
            <svg viewBox="0 0 600 190" preserveAspectRatio="none">
              <defs>
                <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#16a34a" stopOpacity=".24" />
                  <stop offset="1" stopColor="#16a34a" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path className="area" d="M0 160 C60 145,80 155,125 120 S210 130,255 80 S345 100,400 60 S490 70,600 18 L600 190 L0 190Z" />
              <path className="line" d="M0 160 C60 145,80 155,125 120 S210 130,255 80 S345 100,400 60 S490 70,600 18" />
            </svg>
          </div>
        </section>

        <section className="panel">
          <PanelTitle title="Top movers" link="Add alert" onClick={() => setAlertOpen(true)} />
          {prices.map((p: any) => (
            <div className="price-row" key={p.id}>
              <span className="crop-thumb"><Icon name="sprout" /></span>
              <p><b>{p.crop_name}</b><small>per quintal</small></p>
              <strong>{p.price_display}<i className={p.change_pct < 0 ? 'down' : ''}>{p.change_display}</i></strong>
            </div>
          ))}
        </section>
      </div>

      <section className="panel market-table">
        <PanelTitle title="Nearby market prices" link="Set alert" onClick={() => setAlertOpen(true)} />
        <table>
          <thead><tr><th>Crop</th><th>Market</th><th>Current price</th><th>Change</th><th>Trend</th></tr></thead>
          <tbody>
            {prices.map((p: any) => (
              <tr key={p.id}>
                <td>{p.crop_name}</td>
                <td>{p.market_name}</td>
                <td>{p.price_display}</td>
                <td className={p.change_pct < 0 ? 'negative' : 'positive'}>{p.change_display}</td>
                <td><span className="microtrend">⌁</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Modal open={alertOpen} title="Create market price alert" onClose={() => setAlertOpen(false)}>
        <form onSubmit={saveAlert}>
          <label className="field">
            <span>Crop</span>
            <select value={alertCrop} onChange={(e) => setAlertCrop(e.target.value)}>
              <option value="Basmati Rice">Basmati Rice</option>
              <option value="Cotton">Cotton</option>
              <option value="Soybean">Soybean</option>
              <option value="Maize">Maize</option>
            </select>
          </label>
          <label className="field"><span>Target price ({sym} / quintal)</span><input type="number" value={targetPrice} onChange={(e) => setTargetPrice(e.target.value)} required /></label>
          <div className="rm-modal-actions">
            <Button variant="ghost" onClick={() => setAlertOpen(false)}>Cancel</Button>
            <Button type="submit">Create alert</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export function AssistantPage({ notify }: { notify: (msg: string) => void }) {
  const [convs, setConvs] = useState<ConversationItem[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [text, setText] = useState('')
  const [language, setLanguage] = useState('English')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    api.conversations().then((r) => {
      setConvs(r.conversations)
      if (r.conversations.length) setActiveId(r.conversations[0].id)
    }).catch(() => {})
  }, [])

  const activeConv = convs.find((c) => c.id === activeId) || convs[0]

  const newConv = async () => {
    const res = await api.createConversation('New farm advisory', language)
    setConvs((prev) => [res.conversation, ...prev])
    setActiveId(res.conversation.id)
    notify('Started a new Mitra AI conversation')
  }

  const send = async (overrideText?: string) => {
    const msg = (overrideText ?? text).trim()
    if (!msg || !activeConv || sending) return
    setSending(true)
    setText('')
    try {
      const res = await api.sendChatMessage(activeConv.id, msg, language)
      setConvs((prev) => prev.map((c) => (c.id === activeConv.id ? res.conversation : c)))
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <PageHeader
        page="assistant"
        action={
          <select className="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="English">English</option>
            <option value="తెలుగు">తెలుగు</option>
            <option value="हिन्दी">हिन्दी</option>
            <option value="Kiswahili">Kiswahili</option>
          </select>
        }
      />
      <div className="chat-layout">
        <aside className="panel chat-history">
          <Button icon="plus" onClick={newConv}>New conversation</Button>
          <small>TODAY</small>
          {convs.filter((c) => c.bucket === 'TODAY').map((c) => (
            <button key={c.id} className={activeConv?.id === c.id ? 'active' : ''} onClick={() => setActiveId(c.id)}>
              <Icon name="spark" size={16} />{c.title}
            </button>
          ))}
          <small>PREVIOUS</small>
          {convs.filter((c) => c.bucket !== 'TODAY').map((c) => (
            <button key={c.id} className={activeConv?.id === c.id ? 'active' : ''} onClick={() => setActiveId(c.id)}>
              <Icon name="spark" size={16} />{c.title}
            </button>
          ))}
        </aside>

        <section className="panel chat-main">
          <div className="chat-title">
            <div className="ai-avatar"><Icon name="spark" /></div>
            <div><b>Mitra AI</b><span><i /> Online · Farm context enabled</span></div>
          </div>
          <div className="messages">
            {(activeConv?.messages || []).map((m, i) => (
              <div key={m.id || i} className={m.role === 'user' ? 'message user-message' : 'message ai-message'}>
                {m.role !== 'user' && <div className="ai-avatar"><Icon name="spark" size={16} /></div>}
                <div>
                  <p>{m.content}</p>
                  {i === 0 && (
                    <div className="suggestions">
                      {['What needs attention today?', 'When should I irrigate?', 'Check market prices'].map((s) => (
                        <button key={s} onClick={() => send(s)}>{s}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="chat-input">
            <button type="button" onClick={newConv}><Icon name="plus" /></button>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ask Mitra anything about your farm..."
            />
            <button type="button" onClick={() => send('What needs attention today?')}><Icon name="scan" /></button>
            <button type="button" className="send" onClick={() => send()}><Icon name="arrow" /></button>
          </div>
        </section>
      </div>
    </>
  )
}

export function SoilPage({ notify }: { notify: (msg: string) => void }) {
  const [samples, setSamples] = useState<SoilSampleItem[]>([])
  const [sampleModal, setSampleModal] = useState(false)
  const [form, setForm] = useState({ field_name: 'North Field', soil_type: 'Loamy soil', ph_level: '6.8', nitrogen_mg_kg: '64', phosphorus_mg_kg: '50', potassium_mg_kg: '42', moisture_pct: '40' })
  const reportInputRef = useRef<HTMLInputElement | null>(null)

  const load = () => api.soilSamples().then((r) => setSamples(r.samples)).catch(() => {})
  useEffect(() => { load() }, [])

  const latest = samples[0] || {
    field_name: 'North Field',
    soil_type: 'Loamy soil',
    tested_date: '12 Jun 2026',
    overall_score: 82,
    condition_label: 'Good condition',
    ph_level: 6.8,
    nitrogen_mg_kg: 62,
    phosphorus_mg_kg: 48,
    potassium_mg_kg: 31,
    moisture_pct: 38,
    insight: 'Potassium is slightly below the ideal range. Add 18–22 kg/ha before the next irrigation.',
    history_scores: [
      { month: 'Jan', score: 45 },
      { month: 'Feb', score: 58 },
      { month: 'Mar', score: 52 },
      { month: 'Apr', score: 67 },
      { month: 'May', score: 74 },
      { month: 'Jun', score: 82 },
    ],
  }

  const submitSample = async (e: React.FormEvent) => {
    e.preventDefault()
    await api.createSoilSample({
      field_name: form.field_name,
      soil_type: form.soil_type,
      ph_level: parseFloat(form.ph_level),
      nitrogen_mg_kg: parseFloat(form.nitrogen_mg_kg),
      phosphorus_mg_kg: parseFloat(form.phosphorus_mg_kg),
      potassium_mg_kg: parseFloat(form.potassium_mg_kg),
      moisture_pct: parseFloat(form.moisture_pct),
    })
    setSampleModal(false)
    notify('Soil sample recorded and scored')
    load()
  }

  const handleReportUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    await api.uploadSoilReport(latest.field_name, f)
    notify(`Soil lab report "${f.name}" imported`)
    load()
  }

  const statusTag = (val: number, low: number, opt: number) => (val < low ? 'Low' : val >= opt ? 'Optimal' : 'Good')

  return (
    <>
      <input ref={reportInputRef} type="file" style={{ display: 'none' }} onChange={handleReportUpload} />
      <PageHeader
        page="soil"
        action={
          <>
            <Button variant="secondary" onClick={() => reportInputRef.current?.click()}>Upload soil report</Button>
            <Button icon="plus" onClick={() => setSampleModal(true)}>Add sample</Button>
          </>
        }
      />
      <section className="soil-score panel">
        <div className="score-ring soil-ring">{latest.overall_score}<small>/100</small></div>
        <div>
          <span className="eyebrow">OVERALL SOIL HEALTH</span>
          <h2>{latest.condition_label}</h2>
          <p>{latest.field_name} · {latest.soil_type} · Last tested {latest.tested_date}</p>
        </div>
        <div className="soil-note"><Icon name="spark" /><p><b>Mitra insight</b><span>{latest.insight}</span></p></div>
      </section>

      <div className="nutrient-grid">
        {[
          ['pH Level', `${latest.ph_level}`, latest.ph_level >= 6 && latest.ph_level <= 7.5 ? 'Optimal' : 'Low', '70%'],
          ['Nitrogen', `${Math.round(latest.nitrogen_mg_kg)} mg/kg`, statusTag(latest.nitrogen_mg_kg, 45, 65), `${Math.min(100, latest.nitrogen_mg_kg)}%`],
          ['Phosphorus', `${Math.round(latest.phosphorus_mg_kg)} mg/kg`, statusTag(latest.phosphorus_mg_kg, 35, 45), `${Math.min(100, latest.phosphorus_mg_kg + 25)}%`],
          ['Potassium', `${Math.round(latest.potassium_mg_kg)} mg/kg`, statusTag(latest.potassium_mg_kg, 45, 60), `${Math.min(100, latest.potassium_mg_kg + 10)}%`],
          ['Soil Moisture', `${Math.round(latest.moisture_pct)}%`, statusTag(latest.moisture_pct, 30, 45), `${Math.min(100, latest.moisture_pct + 25)}%`],
        ].map(([a, b, c, w]) => (
          <article className="panel nutrient" key={a}>
            <span>{a}<i className={c === 'Low' ? 'low' : ''}>{c}</i></span>
            <strong>{b}</strong>
            <div><span style={{ width: w }} /></div>
            <small>Ideal range: {a === 'pH Level' ? '6.0–7.5' : '45–80'}</small>
          </article>
        ))}
      </div>

      <section className="panel">
        <PanelTitle title="Nutrient history" link="Last 6 months ⌄" />
        <div className="soil-bars">
          {latest.history_scores.map((h) => (
            <div key={h.month}><span style={{ height: `${h.score}%` }} /><small>{h.month}</small></div>
          ))}
        </div>
      </section>

      <Modal open={sampleModal} title="Add soil sample" onClose={() => setSampleModal(false)}>
        <form onSubmit={submitSample}>
          <div className="two-col">
            <label className="field"><span>Field name</span><input value={form.field_name} onChange={(e) => setForm({ ...form, field_name: e.target.value })} /></label>
            <label className="field"><span>Soil type</span><input value={form.soil_type} onChange={(e) => setForm({ ...form, soil_type: e.target.value })} /></label>
          </div>
          <div className="two-col">
            <label className="field"><span>pH level</span><input type="number" step="0.1" value={form.ph_level} onChange={(e) => setForm({ ...form, ph_level: e.target.value })} /></label>
            <label className="field"><span>Nitrogen (mg/kg)</span><input type="number" value={form.nitrogen_mg_kg} onChange={(e) => setForm({ ...form, nitrogen_mg_kg: e.target.value })} /></label>
          </div>
          <div className="two-col">
            <label className="field"><span>Phosphorus (mg/kg)</span><input type="number" value={form.phosphorus_mg_kg} onChange={(e) => setForm({ ...form, phosphorus_mg_kg: e.target.value })} /></label>
            <label className="field"><span>Potassium (mg/kg)</span><input type="number" value={form.potassium_mg_kg} onChange={(e) => setForm({ ...form, potassium_mg_kg: e.target.value })} /></label>
          </div>
          <label className="field"><span>Moisture (%)</span><input type="number" value={form.moisture_pct} onChange={(e) => setForm({ ...form, moisture_pct: e.target.value })} /></label>
          <div className="rm-modal-actions">
            <Button variant="ghost" onClick={() => setSampleModal(false)}>Cancel</Button>
            <Button type="submit">Save sample</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export function CropDetails({
  cropId,
  go,
  notify,
}: {
  cropId: number
  go: (p: PageId) => void
  notify: (msg: string) => void
}) {
  const [crop, setCrop] = useState<CropItem | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [actOpen, setActOpen] = useState(false)
  const [stage, setStage] = useState('Flowering')
  const [healthStatus, setHealthStatus] = useState('Healthy')
  const [growthPct, setGrowthPct] = useState('72')
  const [actTitle, setActTitle] = useState('')

  const load = () => {
    api.getCrop(cropId).then((r) => {
      setCrop(r.crop)
      setStage(r.crop.growth_stage)
      setHealthStatus(r.crop.health_status)
      setGrowthPct(String(r.crop.growth_pct))
    }).catch(() => {
      api.crops().then((r) => r.crops[0] && setCrop(r.crops[0])).catch(() => {})
    })
  }
  useEffect(() => { load() }, [cropId])

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!crop) return
    await api.updateCrop(crop.id, {
      growth_stage: stage,
      health_status: healthStatus,
      growth_pct: parseInt(growthPct) || crop.growth_pct,
    })
    setEditOpen(false)
    notify('Crop details updated')
    load()
  }

  const saveActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!crop || !actTitle.trim()) return
    await api.createActivity({
      crop_id: crop.id,
      title: actTitle,
      category: 'irrigate',
      field_name: crop.field_name,
      activity_date: '2026-06-18',
      activity_time: '5:30 PM',
    })
    setActOpen(false)
    setActTitle('')
    notify('Activity added for ' + crop.name)
  }

  const c = crop || {
    id: 1,
    name: 'Basmati Rice',
    field_name: 'North Field',
    area_ha: 14.2,
    planted_date: '14 Jun',
    planted_days_ago: 46,
    expected_harvest_date: '26 July 2026',
    days_to_harvest: 42,
    growth_stage: 'Flowering',
    growth_pct: 72,
    health_status: 'Healthy',
    health_score: 94,
    expected_yield_t_ha: 4.8,
    yield_delta_note: '+8% vs target',
    next_irrigation: 'Today · At 5:30 PM',
    last_fertilizer: '8 days · NPK 20:10:10',
    timeline: [
      { icon: 'check', stage: 'Land preparation', date: 'Completed · 02 Jun', current: false },
      { icon: 'check', stage: 'Sowing', date: 'Completed · 14 Jun', current: false },
      { icon: 'sprout', stage: 'Flowering', date: 'Current stage · Day 46', current: true },
      { icon: 'calendar', stage: 'Grain filling', date: 'Expected · 28 Jun', current: false },
      { icon: 'farm', stage: 'Harvest', date: 'Expected · 26 Jul', current: false },
    ],
  }

  return (
    <>
      <PageHeader
        page="crop-details"
        titleOverride={c.name}
        subtitleOverride={`${c.field_name} · ${c.area_ha} hectares · Planted ${c.planted_date}`}
        action={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(true)}>Edit crop</Button>
            <Button icon="plus" onClick={() => setActOpen(true)}>Add activity</Button>
          </>
        }
      />
      <section className="crop-detail-hero">
        <div className="crop-illustration"><Icon name="sprout" size={74} /></div>
        <div>
          <span className="status-pill">{c.health_status}</span>
          <h2>{c.growth_stage} stage</h2>
          <p>Estimated harvest in {c.days_to_harvest} days · {c.expected_harvest_date}</p>
          <div className="growth-track"><span style={{ width: `${c.growth_pct}%` }} /><i>{c.growth_pct}% complete</i></div>
        </div>
        <div className="detail-score"><b>{c.health_score}</b><span>Health score</span></div>
      </section>

      <div className="metrics-grid">
        <MetricCard icon="calendar" label="Planted" value={c.planted_date} note={`${c.planted_days_ago} days ago`} />
        <MetricCard icon="droplet" label="Next irrigation" value={c.next_irrigation.split('·')[0].trim()} note={c.next_irrigation.split('·')[1]?.trim() || 'Scheduled'} />
        <MetricCard icon="soil" label="Last fertilizer" value={c.last_fertilizer.split('·')[0].trim()} note={c.last_fertilizer.split('·')[1]?.trim() || 'Balanced NPK'} />
        <MetricCard icon="chart" label="Expected yield" value={`${c.expected_yield_t_ha} t/ha`} note={c.yield_delta_note} />
      </div>

      <section className="panel timeline">
        <PanelTitle title="Crop timeline" link="View calendar" onClick={() => go('calendar')} />
        {c.timeline.map((t) => (
          <div className={t.current ? 'current' : ''} key={t.stage}>
            <span><Icon name={(t.icon as IconName) || 'check'} /></span>
            <p><b>{t.stage}</b><small>{t.date}</small></p>
          </div>
        ))}
      </section>

      <Modal open={editOpen} title={`Edit ${c.name}`} onClose={() => setEditOpen(false)}>
        <form onSubmit={saveEdit}>
          <label className="field"><span>Growth stage</span><input value={stage} onChange={(e) => setStage(e.target.value)} /></label>
          <div className="two-col">
            <label className="field">
              <span>Health status</span>
              <select value={healthStatus} onChange={(e) => setHealthStatus(e.target.value)}>
                <option value="Healthy">Healthy</option>
                <option value="Attention">Attention</option>
                <option value="At Risk">At Risk</option>
              </select>
            </label>
            <label className="field"><span>Growth (%)</span><input type="number" min="0" max="100" value={growthPct} onChange={(e) => setGrowthPct(e.target.value)} /></label>
          </div>
          <div className="rm-modal-actions">
            <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </Modal>

      <Modal open={actOpen} title="Add crop activity" onClose={() => setActOpen(false)}>
        <form onSubmit={saveActivity}>
          <label className="field"><span>Activity title</span><input value={actTitle} onChange={(e) => setActTitle(e.target.value)} placeholder="e.g. Foliar spray" required /></label>
          <div className="rm-modal-actions">
            <Button variant="ghost" onClick={() => setActOpen(false)}>Cancel</Button>
            <Button type="submit">Add activity</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export function CalendarPage({ notify }: { notify: (msg: string) => void }) {
  const [activities, setActivities] = useState<CalendarActivityItem[]>([])
  const [monthOffset, setMonthOffset] = useState(0) // 0 = June 2026
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('irrigate')
  const [date, setDate] = useState('2026-06-18')
  const [time, setTime] = useState('5:30 PM')

  const load = () => api.activities().then((r) => setActivities(r.activities)).catch(() => {})
  useEffect(() => { load() }, [])

  const baseDate = new Date(2026, 5 + monthOffset, 1) // Month 5 = June
  const year = baseDate.getFullYear()
  const monthIdx = baseDate.getMonth()
  const monthName = baseDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const firstDayOfWeek = baseDate.getDay()
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate()
  const totalCells = Math.ceil((firstDayOfWeek + daysInMonth) / 7) * 7
  const cells = Array.from({ length: totalCells }, (_, i) => {
    const dayNum = i - firstDayOfWeek + 1
    return dayNum >= 1 && dayNum <= daysInMonth ? dayNum : null
  })

  const createAct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    await api.createActivity({ title, category, activity_date: date, activity_time: time, field_name: 'North Field' })
    setTitle('')
    setModalOpen(false)
    notify('Calendar activity saved')
    load()
  }

  const todayStr = '2026-06-18'
  const agendaItems = activities.filter((a) => a.activity_date === todayStr)

  return (
    <>
      <PageHeader page="calendar" action={<Button icon="plus" onClick={() => setModalOpen(true)}>Add activity</Button>} />
      <div className="calendar-layout">
        <section className="panel calendar-card">
          <div className="calendar-head">
            <button onClick={() => setMonthOffset((m) => m - 1)}>‹</button>
            <h3>{monthName}</h3>
            <button onClick={() => setMonthOffset((m) => m + 1)}>›</button>
            <button onClick={() => setMonthOffset(0)}>Today</button>
          </div>
          <div className="calendar-grid">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((x) => <b key={x}>{x}</b>)}
            {cells.map((d, i) => {
              const iso = d ? `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}` : ''
              const dayEvents = iso ? activities.filter((a) => a.activity_date === iso) : []
              return (
                <div className={iso === todayStr ? 'today' : ''} key={i}>
                  <span>{d ?? ''}</span>
                  {dayEvents.map((ev) => (
                    <i key={ev.id} className={ev.category}>{ev.title}</i>
                  ))}
                </div>
              )
            })}
          </div>
        </section>

        <aside className="panel agenda">
          <PanelTitle title="Today’s agenda" link="18 June" onClick={() => setModalOpen(true)} />
          {agendaItems.map((a) => (
            <div
              className="activity"
              key={a.id}
              style={{ cursor: 'pointer', opacity: a.status === 'completed' ? 0.55 : 1 }}
              onClick={async () => {
                await api.updateActivity(a.id, { status: a.status === 'completed' ? 'planned' : 'completed' })
                load()
              }}
            >
              <span><Icon name={a.category === 'scan-event' ? 'scan' : a.category === 'harvest' ? 'book' : 'droplet'} /></span>
              <p><small>{a.activity_time} {a.status === 'completed' ? '· Done' : ''}</small><b>{a.title}</b></p>
            </div>
          ))}
        </aside>
      </div>

      <Modal open={modalOpen} title="Add calendar activity" onClose={() => setModalOpen(false)}>
        <form onSubmit={createAct}>
          <label className="field"><span>Title</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Neem oil spray" required /></label>
          <div className="two-col">
            <label className="field">
              <span>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="irrigate">Irrigation</option>
                <option value="fertilize">Fertilizer</option>
                <option value="scan-event">Crop scan</option>
                <option value="harvest">Harvest</option>
              </select>
            </label>
            <label className="field"><span>Date</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          </div>
          <label className="field"><span>Time</span><input value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <div className="rm-modal-actions">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add to calendar</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export function CommunityPage({
  user,
  notify,
}: {
  user: UserProfile | null
  notify: (msg: string) => void
}) {
  const [posts, setPosts] = useState<CommunityPostItem[]>([])
  const [groups, setGroups] = useState<any[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [newContent, setNewContent] = useState('')
  const [groupName, setGroupName] = useState('Telangana Rice Growers')
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({})
  const [commentText, setCommentText] = useState<Record<number, string>>({})

  const load = () => {
    api.community().then((r) => {
      setPosts(r.posts)
      setGroups(r.groups)
    }).catch(() => {})
  }
  useEffect(() => { load() }, [])

  const submitPost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newContent.trim()) return
    await api.createPost(newContent, groupName)
    setNewContent('')
    setModalOpen(false)
    notify('Post published to community')
    load()
  }

  return (
    <>
      <PageHeader page="community" action={<Button icon="plus" onClick={() => setModalOpen(true)}>Create post</Button>} />
      <div className="community-layout">
        <section>
          <div className="panel create-post">
            <div className="top-avatar">{user?.initials || 'AR'}</div>
            <button onClick={() => setModalOpen(true)}>Share an update or ask the community...</button>
            <Icon name="scan" />
            <Icon name="book" />
          </div>

          {posts.map((p) => (
            <article className="panel post" key={p.id}>
              <header>
                <span className={`community-avatar c${p.avatar_variant % 2}`}>{p.author_initials}</span>
                <p><b>{p.author_name}</b><small>{p.group_name} · {p.time_label}</small></p>
                <button>•••</button>
              </header>
              <p>{p.content}</p>
              <div className={`post-image pi${p.image_variant % 2}`}><Icon name="sprout" size={72} /></div>
              <footer>
                <button
                  onClick={async () => {
                    const r = await api.toggleLike(p.id)
                    setPosts((prev) => prev.map((x) => (x.id === p.id ? r.post : x)))
                  }}
                >
                  {p.liked ? '♥' : '♡'} {p.likes_count} likes
                </button>
                <button onClick={() => setOpenComments((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}>
                  ◯ {p.comments_count} comments
                </button>
                <button onClick={() => notify('Post link copied')}>↗ Share</button>
              </footer>
              {openComments[p.id] && (
                <div className="rm-comment-list">
                  {p.comments.map((c) => (
                    <div className="rm-comment-item" key={c.id}>
                      <b>{c.author_name}:</b> {c.content}
                    </div>
                  ))}
                  <form
                    className="rm-comment-form"
                    onSubmit={async (e) => {
                      e.preventDefault()
                      const txt = (commentText[p.id] || '').trim()
                      if (!txt) return
                      const r = await api.addComment(p.id, txt)
                      setPosts((prev) => prev.map((x) => (x.id === p.id ? r.post : x)))
                      setCommentText((prev) => ({ ...prev, [p.id]: '' }))
                    }}
                  >
                    <input
                      value={commentText[p.id] || ''}
                      onChange={(e) => setCommentText((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      placeholder="Write a reply..."
                    />
                    <Button type="submit">Reply</Button>
                  </form>
                </div>
              )}
            </article>
          ))}
        </section>

        <aside>
          <section className="panel">
            <PanelTitle title="Your groups" link="Discover" />
            {groups.map((g) => (
              <div className="group" key={g.id}>
                <span>{g.name.split(' ').map((y: string) => y[0]).join('').slice(0, 2)}</span>
                <p><b>{g.name}</b><small>{g.members_label}</small></p>
              </div>
            ))}
          </section>
          <section className="panel experts">
            <h3>Ask an expert</h3>
            <p>Get verified answers from agronomists.</p>
            <Button variant="secondary" onClick={() => setModalOpen(true)}>Ask a question</Button>
          </section>
        </aside>
      </div>

      <Modal open={modalOpen} title="Create community post" onClose={() => setModalOpen(false)}>
        <form onSubmit={submitPost}>
          <label className="field">
            <span>Group</span>
            <select value={groupName} onChange={(e) => setGroupName(e.target.value)}>
              <option value="Telangana Rice Growers">Telangana Rice Growers</option>
              <option value="Organic Farming India">Organic Farming India</option>
              <option value="Global Cotton Network">Global Cotton Network</option>
            </select>
          </label>
          <label className="field">
            <span>Your update or question</span>
            <textarea value={newContent} onChange={(e) => setNewContent(e.target.value)} placeholder="Share a tip or ask fellow growers..." required />
          </label>
          <div className="rm-modal-actions">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Publish post</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export function ProfilePage({
  user,
  onUserUpdated,
  go,
  notify,
}: {
  user: UserProfile | null
  onUserUpdated: (u: UserProfile) => void
  go: (p: PageId) => void
  notify: (msg: string) => void
}) {
  const [editOpen, setEditOpen] = useState(false)
  const [fullName, setFullName] = useState(user?.full_name || 'Arjun Reddy')
  const [district, setDistrict] = useState(user?.district || 'Warangal')
  const [stateName, setStateName] = useState(user?.state || 'Telangana')
  const [primaryFarm, setPrimaryFarm] = useState(user?.primary_farm_name || 'Green Valley Farm')
  const [farmingType, setFarmingType] = useState(user?.farming_type || 'Mixed crop farming')
  const [soilType, setSoilType] = useState(user?.soil_type || 'Loamy soil')

  useEffect(() => {
    if (user) {
      setFullName(user.full_name)
      setDistrict(user.district)
      setStateName(user.state)
      setPrimaryFarm(user.primary_farm_name)
      setFarmingType(user.farming_type)
      setSoilType(user.soil_type)
    }
  }, [user])

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await api.updateProfile({
      full_name: fullName,
      district,
      state: stateName,
      primary_farm_name: primaryFarm,
      farming_type: farmingType,
      soil_type: soilType,
    })
    onUserUpdated(res.user)
    setEditOpen(false)
    notify('Profile updated')
  }

  return (
    <>
      <PageHeader
        page="profile"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="secondary" onClick={() => setEditOpen(true)}>Edit profile</Button>
            <Button
              variant="ghost"
              onClick={() => {
                setAuthToken(null)
                go('login')
              }}
            >
              Sign out
            </Button>
          </div>
        }
      />
      <section className="profile-hero panel">
        <div className="profile-avatar">{user?.initials || 'AR'}</div>
        <div>
          <h2>{user?.full_name || 'Arjun Reddy'}</h2>
          <p><Icon name="pin" size={15} /> {user?.district || 'Warangal'}, {user?.state || 'Telangana'}, {user?.country || 'India'}</p>
          <span>Rice & cotton farmer · {user?.experience_years || 16} years experience</span>
        </div>
        <div><b>28.4 ha</b><span>Total farm area</span></div>
        <div><b>{user?.community_points || 842}</b><span>Community points</span></div>
      </section>

      <div className="profile-grid">
        <section className="panel">
          <PanelTitle title="Farm information" link="Edit" onClick={() => setEditOpen(true)} />
          {[
            ['Primary farm', user?.primary_farm_name || 'Green Valley Farm'],
            ['Farming type', user?.farming_type || 'Mixed crop farming'],
            ['Main crops', (user?.main_crops || ['Rice', 'Cotton', 'Maize']).join(', ')],
            ['Soil type', user?.soil_type || 'Loamy soil'],
            ['Member since', user?.member_since || 'March 2024'],
          ].map(([a, b]) => (
            <div className="info-row" key={a}><span>{a}</span><b>{b}</b></div>
          ))}
        </section>

        <section className="panel">
          <PanelTitle title="Community activity" link="View community" onClick={() => go('community')} />
          <div className="profile-stats">
            <div><b>24</b><span>Posts</span></div>
            <div><b>186</b><span>Answers</span></div>
            <div><b>1.2k</b><span>Connections</span></div>
          </div>
          <div className="badge-row">
            <span><Icon name="sprout" /> Crop mentor</span>
            <span><Icon name="people" /> Helpful farmer</span>
          </div>
        </section>
      </div>

      <Modal open={editOpen} title="Edit farmer profile" onClose={() => setEditOpen(false)}>
        <form onSubmit={saveProfile}>
          <label className="field"><span>Full name</span><input value={fullName} onChange={(e) => setFullName(e.target.value)} required /></label>
          <div className="two-col">
            <label className="field"><span>District</span><input value={district} onChange={(e) => setDistrict(e.target.value)} /></label>
            <label className="field"><span>State</span><input value={stateName} onChange={(e) => setStateName(e.target.value)} /></label>
          </div>
          <div className="two-col">
            <label className="field"><span>Primary farm</span><input value={primaryFarm} onChange={(e) => setPrimaryFarm(e.target.value)} /></label>
            <label className="field"><span>Soil type</span><input value={soilType} onChange={(e) => setSoilType(e.target.value)} /></label>
          </div>
          <label className="field"><span>Farming type</span><input value={farmingType} onChange={(e) => setFarmingType(e.target.value)} /></label>
          <div className="rm-modal-actions">
            <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">Save profile</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
