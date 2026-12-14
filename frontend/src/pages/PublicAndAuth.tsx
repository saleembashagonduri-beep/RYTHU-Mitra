import React, { useState } from 'react'
import { api, setAuthToken, UserProfile } from '../api/client'
import { Button, Icon, IconName, Logo, PageId, pageInfo, publicNav } from '../components/Icons'

const faqItems: [string, string][] = [
  [
    'Is Rythu Mitra free for farmers?',
    'Yes. Core farm management, weather, community, and AI advisory tools are free for individual farmers. Advanced organization plans are also available.',
  ],
  [
    'How accurate is AI disease detection?',
    'Mitra Vision AI is trained on verified field imagery across 1,200+ crop conditions and delivers rapid confidence-scored diagnoses alongside practical treatment steps.',
  ],
  [
    'Does it work in my language?',
    'Yes. Rythu Mitra supports 18 regional languages including English, Telugu, Hindi, and Swahili so farmers can read advisories and ask Mitra in their native language.',
  ],
  [
    'Can I use the app without internet?',
    'Key field schedules, saved disease reports, and soil cards remain viewable in low-connectivity areas and sync automatically when your connection returns.',
  ],
]

const featureItems: [IconName, string, string][] = [
  ['scan', 'AI Disease Detection', 'Instantly detect 1,200+ crop diseases from a simple photo and receive clear treatment plans.'],
  ['cloud', 'Smart Weather', 'Field-level forecasts, agricultural alerts, and timely recommendations for every operation.'],
  ['chart', 'Global Market Prices', 'Compare live crop prices, understand demand, and choose the best market for your harvest.'],
  ['sprout', 'Crop Management', 'Track planting, growth stages, inputs, health, and harvest across every field.'],
  ['soil', 'Soil Intelligence', 'Turn lab reports and sensor readings into practical nutrient and irrigation guidance.'],
  ['spark', 'Mitra AI Assistant', 'Ask questions by text, voice, or photo in your preferred local language.'],
  ['people', 'Farmer Community', 'Share trusted knowledge with growers and experts across your region and the world.'],
]

export function PublicHeader({ page, go }: { page: PageId; go: (p: PageId) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="public-header">
      <button className="logo-button" onClick={() => go('home')}><Logo /></button>
      <nav className={open ? 'public-nav open' : 'public-nav'}>
        {publicNav.map(([label, id]) => (
          <button
            key={id}
            className={page === id ? 'active' : ''}
            onClick={() => { go(id); setOpen(false) }}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="header-actions">
        <button className="text-button" onClick={() => go('login')}>Log in</button>
        <Button onClick={() => go('register')}>Get started</Button>
      </div>
      <button className="mobile-menu" onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'menu'} />
      </button>
    </header>
  )
}

export function Home({ go }: { go: (p: PageId) => void }) {
  return (
    <main>
      <section className="hero">
        <img src="/rythu-hero.png" alt="Farmer walking through a healthy green field at sunrise" />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="eyebrow light"><span className="live-dot" /> AI-POWERED GLOBAL AGRICULTURE</span>
          <h1>Empowering Farmers.<br />Growing a <em>Smarter World.</em></h1>
          <p>Transform your farming with artificial intelligence, smart agriculture, real-time weather insights, and global market intelligence.</p>
          <div className="button-row">
            <Button onClick={() => go('register')} icon="arrow">Start growing smarter</Button>
            <Button variant="secondary" onClick={() => go('features')}>Explore platform</Button>
          </div>
          <div className="trust-row">
            <div className="avatar-stack"><span>AK</span><span>MS</span><span>JL</span></div>
            <b>Trusted by 2.4M+ farmers</b>
            <span className="stars">★★★★★</span>
            <span>4.9/5</span>
          </div>
        </div>
        <div className="hero-float glass-card">
          <span className="weather-icon">28°</span>
          <div><small>YOUR FARM TODAY</small><b>Ideal for irrigation</b><span>Warangal, India · Clear</span></div>
          <span className="status-pill">Optimal</span>
        </div>
      </section>

      <section className="stats-band">
        {[['42+', 'Countries connected'], ['2.4M', 'Farmers empowered'], ['18%', 'Average yield growth'], ['98.6%', 'AI detection accuracy']].map(([n, l]) => (
          <div key={l}><strong>{n}</strong><span>{l}</span></div>
        ))}
      </section>

      <section className="section feature-intro">
        <div className="section-heading">
          <span className="eyebrow">ONE INTELLIGENT ECOSYSTEM</span>
          <h2>Everything your farm needs.<br /><em>One step ahead.</em></h2>
          <p>From the soil beneath your feet to markets around the world, Rythu Mitra turns complex data into simple, timely decisions.</p>
        </div>
        <div className="bento-grid">
          <article className="bento-card bento-ai">
            <div className="card-icon"><Icon name="scan" /></div>
            <span className="tag">MITRA VISION AI</span>
            <h3>Spot crop disease before it spreads.</h3>
            <p>Upload a photo and receive an expert diagnosis with treatment guidance in under 30 seconds.</p>
            <div className="scan-demo">
              <div className="leaf-visual"><Icon name="leaf" size={72} /><span className="scan-line" /></div>
              <div><span>Analysis complete</span><strong>Healthy leaf tissue</strong><small>98.6% confidence</small></div>
            </div>
          </article>
          <article className="bento-card weather-card">
            <div className="card-icon"><Icon name="cloud" /></div>
            <span className="tag">HYPERLOCAL WEATHER</span>
            <h3>Forecasts built for farming.</h3>
            <div className="temp-row"><strong>28°</strong><div><b>Clear skies</b><span>Feels like 30°</span></div></div>
            <div className="mini-days">
              {['NOW', '12 PM', '3 PM', '6 PM'].map((x, i) => (
                <div key={x}><span>{x}</span><b>{28 + i}°</b><small>{i === 3 ? 'Cloudy' : 'Sunny'}</small></div>
              ))}
            </div>
          </article>
          <article className="bento-card market-card">
            <div className="card-icon"><Icon name="chart" /></div>
            <span className="tag">GLOBAL MARKETS</span>
            <h3>Sell at the right time.</h3>
            <div className="market-line"><span>Premium Rice</span><b>₹3,240 <i>+4.2%</i></b></div>
            <div className="spark-chart">
              <svg viewBox="0 0 320 80" preserveAspectRatio="none">
                <path d="M0 70 C40 60,55 66,82 46 S130 54,155 31 S200 38,230 21 S277 30,320 5" />
              </svg>
            </div>
          </article>
          <article className="bento-card assistant-card">
            <div className="orb"><Icon name="spark" size={30} /></div>
            <div>
              <span className="tag">MITRA AI ASSISTANT</span>
              <h3>“What should I do before tomorrow’s rain?”</h3>
              <p>Apply fertilizer after the rain passes. I’ve adjusted your field schedule and set a reminder.</p>
              <button onClick={() => go('assistant')}>Ask Mitra <Icon name="arrow" size={16} /></button>
            </div>
          </article>
        </div>
      </section>

      <section className="section impact-section">
        <div>
          <span className="eyebrow">BUILT FOR THE REAL WORLD</span>
          <h2>Local knowledge.<br /><em>Global intelligence.</em></h2>
          <p>Rythu Mitra speaks your language, understands your crops, and brings global agricultural intelligence to your fingertips.</p>
          <div className="check-list">
            {['Available in 18 regional languages', 'Insights localized to your farm and climate', 'Works in low-connectivity regions', 'Trusted agricultural knowledge network'].map((x) => (
              <span key={x}><i><Icon name="check" size={14} /></i>{x}</span>
            ))}
          </div>
        </div>
        <div className="world-card">
          <div className="world-glow" />
          <Icon name="leaf" size={94} />
          <span className="pin p1" /><span className="pin p2" /><span className="pin p3" />
          <div className="world-stat"><b>42 countries</b><span>Growing together</span></div>
        </div>
      </section>

      <section className="testimonial-section">
        <div className="quote-mark">“</div>
        <blockquote>Rythu Mitra helped me recognize a rice infection early and saved almost half my harvest. It feels like having an expert beside me every day.</blockquote>
        <div className="quote-person">
          <div className="person-avatar">RK</div>
          <div><b>Ravi Kumar</b><span>Rice farmer · Telangana, India</span></div>
        </div>
      </section>

      <section className="section faq">
        <div>
          <span className="eyebrow">QUESTIONS, ANSWERED</span>
          <h2>Everything you need<br />to <em>grow with confidence.</em></h2>
        </div>
        <div>
          {faqItems.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>{q}<Icon name="plus" size={18} /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta">
        <span className="eyebrow light">YOUR FARM. YOUR FUTURE.</span>
        <h2>Ready to grow smarter?</h2>
        <p>Join millions of farmers building a more productive and sustainable world.</p>
        <Button onClick={() => go('register')} icon="arrow">Create your free account</Button>
      </section>
    </main>
  )
}

export function Footer({ go }: { go: (p: PageId) => void }) {
  return (
    <footer>
      <div className="footer-brand">
        <Logo dark />
        <p>Intelligence for every field.<br />Opportunity for every farmer.</p>
      </div>
      <div>
        <b>Platform</b>
        <button onClick={() => go('features')}>Features</button>
        <button onClick={() => go('weather')}>Weather</button>
        <button onClick={() => go('markets')}>Market prices</button>
      </div>
      <div>
        <b>Company</b>
        <button onClick={() => go('about')}>About us</button>
        <button onClick={() => go('contact')}>Contact</button>
        <button onClick={() => go('knowledge')}>Knowledge</button>
      </div>
      <div>
        <b>Support</b>
        <button onClick={() => go('assistant')}>Help center</button>
        <button onClick={() => go('admin')}>Admin portal</button>
        <button onClick={() => go('schemes')}>Schemes</button>
      </div>
      <small>© 2026 Rythu Mitra Technologies. Growing a smarter world.</small>
    </footer>
  )
}

export function MarketingPage({ page, go }: { page: PageId; go: (p: PageId) => void }) {
  const info = pageInfo[page]
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [contactType, setContactType] = useState('Farmer')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [sending, setSending] = useState(false)

  if (page === 'features') {
    return (
      <>
        <section className="marketing-hero">
          <span className="eyebrow">THE RYTHU MITRA PLATFORM</span>
          <h1>{info.title}</h1>
          <p>{info.subtitle}</p>
        </section>
        <section className="section feature-catalog">
          {featureItems.map(([icon, title, text], i) => (
            <article key={title} className={i === 0 ? 'featured' : ''}>
              <div className="card-icon"><Icon name={icon} /></div>
              <span>0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              <button onClick={() => go((['disease', 'weather', 'markets', 'crops', 'soil', 'assistant', 'community'] as PageId[])[i])}>
                Explore feature <Icon name="arrow" size={16} />
              </button>
            </article>
          ))}
        </section>
      </>
    )
  }

  if (page === 'about') {
    return (
      <>
        <section className="marketing-hero about-hero">
          <span className="eyebrow">OUR STORY</span>
          <h1>{info.title}</h1>
          <p>{info.subtitle}</p>
        </section>
        <section className="section story-grid">
          <div>
            <span className="eyebrow">WHY WE EXIST</span>
            <h2>Farmer-first technology,<br /><em>built without borders.</em></h2>
          </div>
          <div>
            <p>Food begins with a farmer. Yet the people who feed the world often have the least access to timely information, expert support, and fair markets.</p>
            <p>Rythu Mitra was founded to change that. We combine responsible AI, agricultural science, and local knowledge to make world-class farm intelligence accessible to everyone.</p>
          </div>
        </section>
        <section className="values-section">
          {[
            ['Mission', 'Give every farmer the intelligence and confidence to make better decisions.'],
            ['Vision', 'A resilient food system where technology creates opportunity for all.'],
            ['Impact', '2.4 million growers across 42 countries and growing every day.'],
          ].map(([a, b]) => (
            <article key={a}><span>{a}</span><h3>{b}</h3></article>
          ))}
        </section>
        <section className="section team">
          <div className="section-heading"><span className="eyebrow">OUR TEAM</span><h2>Technology meets <em>the field.</em></h2></div>
          <div className="team-grid">
            {['Dr. Maya Rao|Chief Agronomist', 'Arun Patel|Co-founder & CEO', 'Leila Mensah|Global Partnerships', 'Jin Park|AI Research Lead'].map((p, i) => {
              const [n, r] = p.split('|')
              return (
                <article key={n}>
                  <div className={`team-avatar t${i}`}>{n.split(' ').map((x) => x[0]).join('')}</div>
                  <b>{n}</b>
                  <span>{r}</span>
                </article>
              )
            })}
          </div>
        </section>
      </>
    )
  }

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!firstName.trim() || !email.trim() || !message.trim()) {
      setStatus({ kind: 'error', text: 'Please enter your name, email, and message.' })
      return
    }
    setSending(true)
    setStatus(null)
    try {
      const res = await api.submitContact({
        first_name: firstName,
        last_name: lastName,
        email,
        contact_type: contactType,
        message,
      })
      setStatus({ kind: 'success', text: res.message })
      setFirstName('')
      setLastName('')
      setEmail('')
      setMessage('')
    } catch (err: any) {
      setStatus({ kind: 'error', text: err.message || 'Unable to send message.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <section className="marketing-hero">
        <span className="eyebrow">CONTACT RYTHU MITRA</span>
        <h1>{info.title}</h1>
        <p>{info.subtitle}</p>
      </section>
      <section className="section contact-layout">
        <div className="contact-info">
          <h2>We’re here for every question.</h2>
          <p>Whether you’re a farmer, expert, organization, or partner, our team will connect you with the right support.</p>
          {[
            ['pin', 'Global headquarters', 'Hyderabad, Telangana, India'],
            ['people', 'Farmer support', 'support@rythumitra.ag'],
            ['bell', 'Phone', '+91 40 4567 8900'],
          ].map(([i, a, b]) => (
            <div key={a}>
              <span className="card-icon"><Icon name={i as IconName} /></span>
              <p><b>{a}</b><span>{b}</span></p>
            </div>
          ))}
        </div>
        <form className="form-card" onSubmit={handleContactSubmit}>
          {status && <div className={`rm-banner ${status.kind}`}>{status.text}</div>}
          <div className="two-col">
            <label className="field"><span>First name</span><input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Arjun" required /></label>
            <label className="field"><span>Last name</span><input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Reddy" /></label>
          </div>
          <label className="field"><span>Email address</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
          <label className="field">
            <span>I’m contacting as</span>
            <select value={contactType} onChange={(e) => setContactType(e.target.value)}>
              <option value="Farmer">Farmer</option>
              <option value="Agriculture expert">Agriculture expert</option>
              <option value="Organization">Organization</option>
            </select>
          </label>
          <label className="field">
            <span>How can we help?</span>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us a little about your question..." required />
          </label>
          <Button type="submit" disabled={sending}>{sending ? 'Sending...' : 'Send message'}</Button>
        </form>
      </section>
    </>
  )
}

export function AuthPage({
  page,
  go,
  onAuth,
}: {
  page: PageId
  go: (p: PageId) => void
  onAuth: (user: UserProfile) => void
}) {
  const register = page === 'register'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('India')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = register
        ? await api.register({ full_name: fullName, email, phone, country, password })
        : await api.login(email, password)
      setAuthToken(res.access_token)
      onAuth(res.user)
      go(register ? 'onboarding' : 'dashboard')
    } catch (err: any) {
      setError(err.message || 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoLogin = async () => {
    setError('')
    setSubmitting(true)
    try {
      const res = await api.login('arjun@rythumitra.ag', 'farmer123')
      setAuthToken(res.access_token)
      onAuth(res.user)
      go('dashboard')
    } catch (err: any) {
      setError(err.message || 'Demo login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src="/rythu-hero.png" alt="" />
        <div className="auth-overlay" />
        <button className="auth-logo" onClick={() => go('home')}><Logo dark /></button>
        <blockquote>“The future of farming is not just more technology. It is better decisions, made accessible to everyone.”</blockquote>
        <span>RYTHU MITRA · GLOBAL AGRICULTURE INTELLIGENCE</span>
      </div>
      <div className="auth-form">
        <button className="back-link" onClick={() => go('home')}>← Back to home</button>
        <div className="mobile-auth-logo"><Logo /></div>
        <span className="eyebrow">{register ? 'JOIN THE ECOSYSTEM' : 'WELCOME BACK'}</span>
        <h1>{pageInfo[page].title}</h1>
        <p>{pageInfo[page].subtitle}</p>
        {error && <div className="rm-banner error">{error}</div>}
        <form onSubmit={handleSubmit}>
          {register && (
            <label className="field">
              <span>Full name</span>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" required />
            </label>
          )}
          <label className="field">
            <span>Email address</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="arjun@rythumitra.ag" required />
          </label>
          {register && (
            <>
              <label className="field">
                <span>Phone number</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
              </label>
              <label className="field">
                <span>Country</span>
                <select value={country} onChange={(e) => setCountry(e.target.value)}>
                  <option value="India">India</option>
                  <option value="Kenya">Kenya</option>
                  <option value="Brazil">Brazil</option>
                  <option value="United States">United States</option>
                  <option value="Nigeria">Nigeria</option>
                  <option value="Indonesia">Indonesia</option>
                </select>
              </label>
            </>
          )}
          <label className="field">
            <span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" required />
          </label>
          {!register && (
            <div className="form-options">
              <label><input type="checkbox" defaultChecked /> Remember me</label>
              <button type="button" onClick={handleDemoLogin}>Use demo farmer</button>
            </div>
          )}
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Please wait...' : register ? 'Create free account' : 'Sign in to your farm'}
          </Button>
          <div className="or"><span>or continue with</span></div>
          <Button variant="secondary" type="button" onClick={handleDemoLogin}>
            <b className="google-g">G</b> Continue as Arjun Reddy (Demo)
          </Button>
        </form>
        <p className="switch-auth">
          {register ? 'Already have an account?' : 'New to Rythu Mitra?'}{' '}
          <button type="button" onClick={() => go(register ? 'login' : 'register')}>
            {register ? 'Log in' : 'Create account'}
          </button>
        </p>
      </div>
    </div>
  )
}

export function Onboarding({
  go,
  user,
  onUserUpdated,
}: {
  go: (p: PageId) => void
  user: UserProfile | null
  onUserUpdated: (u: UserProfile) => void
}) {
  const [step, setStep] = useState(1)
  const [fullName, setFullName] = useState(user?.full_name || 'Arjun Reddy')
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210')
  const [country, setCountry] = useState(user?.country || 'India')
  const [stateName, setStateName] = useState(user?.state || 'Telangana')
  const [district, setDistrict] = useState(user?.district || 'Warangal')
  const [farmSize, setFarmSize] = useState(user?.farm_size_tier || '10–50 hectares')
  const [farmingType, setFarmingType] = useState(user?.farming_type || 'Mixed farming')
  const [mainCrops, setMainCrops] = useState<string[]>(user?.main_crops?.length ? user.main_crops : ['Rice', 'Cotton'])
  const [language, setLanguage] = useState(user?.preferred_language || 'English')
  const [saving, setSaving] = useState(false)

  const steps = ['Personal info', 'Country', 'Location', 'Farm size', 'Farming type', 'Main crops', 'Language', 'Complete']
  const options: Record<number, string[]> = {
    2: ['India', 'Kenya', 'Brazil', 'United States'],
    4: ['Under 2 hectares', '2–10 hectares', '10–50 hectares', '50+ hectares'],
    5: ['Crop farming', 'Mixed farming', 'Organic farming', 'Livestock'],
    6: ['Rice', 'Wheat', 'Cotton', 'Maize', 'Vegetables', 'Pulses'],
    7: ['English', 'తెలుగు', 'हिन्दी', 'Kiswahili'],
  }

  const isSelected = (val: string) => {
    if (step === 2) return country === val
    if (step === 4) return farmSize === val
    if (step === 5) return farmingType === val
    if (step === 6) return mainCrops.includes(val)
    if (step === 7) return language === val
    return false
  }

  const toggleChoice = (val: string) => {
    if (step === 2) setCountry(val)
    else if (step === 4) setFarmSize(val)
    else if (step === 5) setFarmingType(val)
    else if (step === 6) {
      setMainCrops((prev) => (prev.includes(val) ? (prev.length > 1 ? prev.filter((c) => c !== val) : prev) : [...prev, val]))
    } else if (step === 7) setLanguage(val)
  }

  const finishOnboarding = async () => {
    setSaving(true)
    try {
      const res = await api.saveOnboarding({
        full_name: fullName,
        phone,
        country,
        state: stateName,
        district,
        farm_size_tier: farmSize,
        farming_type: farmingType,
        main_crops: mainCrops,
        preferred_language: language,
      })
      onUserUpdated(res.user)
      go('dashboard')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="onboard-page">
      <aside>
        <Logo dark />
        <div className="step-list">
          {steps.map((s, i) => (
            <div className={step === i + 1 ? 'active' : step > i + 1 ? 'done' : ''} key={s}>
              <span>{step > i + 1 ? <Icon name="check" size={13} /> : i + 1}</span>
              {s}
            </div>
          ))}
        </div>
        <small>© 2026 Rythu Mitra</small>
      </aside>
      <main>
        <div className="mobile-progress"><span style={{ width: `${(step / 8) * 100}%` }} /></div>
        <span className="eyebrow">STEP {step} OF 8</span>
        <h1>{step === 1 ? 'Let’s start with you' : step === 8 ? 'Your farm is ready' : `Choose your ${steps[step - 1].toLowerCase()}`}</h1>
        <p>{step === 8 ? 'Mitra is preparing your personalized dashboard and first recommendations.' : 'This helps us personalize insights and recommendations for your operation.'}</p>

        {step === 1 && (
          <div className="onboard-fields">
            <label className="field"><span>Full name</span><input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Arjun Reddy" /></label>
            <label className="field"><span>Phone number</span><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" /></label>
          </div>
        )}
        {step === 3 && (
          <div className="onboard-fields">
            <label className="field"><span>State / Province</span><input value={stateName} onChange={(e) => setStateName(e.target.value)} placeholder="Telangana" /></label>
            <label className="field"><span>City / District</span><input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Warangal" /></label>
          </div>
        )}
        {options[step] && (
          <div className="choice-grid">
            {options[step].map((x) => (
              <button key={x} type="button" className={isSelected(x) ? 'selected' : ''} onClick={() => toggleChoice(x)}>
                <span>{x.slice(0, 2).toUpperCase()}</span>
                {x}
                <Icon name="check" size={16} />
              </button>
            ))}
          </div>
        )}
        {step === 8 && <div className="complete-orb"><Icon name="check" size={34} /></div>}

        <div className="onboard-actions">
          {step > 1 && <Button variant="ghost" onClick={() => setStep(step - 1)}>Back</Button>}
          <Button
            icon="arrow"
            disabled={saving}
            onClick={() => (step === 8 ? finishOnboarding() : setStep(step + 1))}
          >
            {step === 8 ? (saving ? 'Saving...' : 'Open my dashboard') : 'Continue'}
          </Button>
        </div>
      </main>
    </div>
  )
}
