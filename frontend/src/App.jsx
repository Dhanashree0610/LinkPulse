
import { useState, useEffect } from 'react'
import QRCode from 'qrcode'
import './App.css'

const API = 'http://10.58.229.59:5000/api/urls'

const navigation = [
  { id: 'dashboard', icon: '▦', label: 'Dashboard' },
  { id: 'links', icon: '↗', label: 'My Links' },
  { id: 'analytics', icon: '▥', label: 'Analytics' },
  { id: 'qr', icon: '▦', label: 'QR Codes' },
]

function App() {
  const [page, setPage] = useState('dashboard')
  const [links, setLinks] = useState([])
  const [url, setUrl] = useState('')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  // QR code states
  const [qrData, setQrData] = useState('')
  const [selectedQR, setSelectedQR] = useState(null)
  const [generatingQR, setGeneratingQR] = useState(null)

  const formatLinks = (items) =>
    items.map((item) => ({
      id: item._id,
      original: item.originalUrl,
      short: item.shortUrl,
      clicks: item.clicks || 0,
      status:
        item.expiresAt && new Date(item.expiresAt) < new Date()
          ? 'Expired'
          : 'Active',
    }))

  const fetchLinks = async () => {
    try {
      const response = await fetch(API)
      if (!response.ok) throw new Error('Could not load saved links')

      const result = await response.json()
      if (!result.success) throw new Error(result.message || 'Could not load links')

      setLinks(formatLinks(result.data || []))
    } catch (error) {
      console.error('Fetch links error:', error)
      setNotice('Unable to connect to backend. Make sure your server is running on port 5000.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLinks()
  }, [])

  const createLink = async (e) => {
    e.preventDefault()

    if (!url.trim()) {
      setNotice('Please enter a URL.')
      return
    }

    try {
      const original = /^https?:\/\//i.test(url.trim())
        ? url.trim()
        : `https://${url.trim()}`

      new URL(original)
      setCreating(true)
      setNotice('')

      const response = await fetch(`${API}/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalUrl: original }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'URL shortening failed')
      }

      const newLink = formatLinks([result.data])[0]

      setLinks((previous) => [
        newLink,
        ...previous.filter((link) => link.id !== newLink.id),
      ])

      setUrl('')
      setNotice('URL shortened and saved successfully!')
      setPage('links')
    } catch (error) {
      setNotice(error.message || 'Please enter a valid URL.')
    } finally {
      setCreating(false)
    }
  }

  const copyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link)
      setNotice('Short URL copied successfully!')
    } catch {
      setNotice('Unable to copy. Please copy the URL manually.')
    }
  }

  const refreshLinks = async () => {
    setLoading(true)
    setNotice('')
    await fetchLinks()
  }

  const deleteLink = async (id) => {
    if (!id) {
      setNotice('Invalid link ID.')
      return
    }

    if (deletingId) return

    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this link?'
    )

    if (!confirmed) return

    try {
      setDeletingId(id)
      setNotice('')

      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to delete link')
      }

      setLinks((previous) => previous.filter((link) => link.id !== id))

      if (selectedQR?.id === id) {
        setSelectedQR(null)
        setQrData('')
      }

      setNotice('Link permanently deleted successfully!')
    } catch (error) {
      console.error('Delete link error:', error)
      setNotice(error.message || 'Failed to delete link.')
    } finally {
      setDeletingId(null)
    }
  }

  // Generate QR code from the actual shortened URL
  const generateQR = async (link) => {
    try {
      setGeneratingQR(link.id)
      setNotice('')

      const dataUrl = await QRCode.toDataURL(link.short, {
        width: 350,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#172554',
          light: '#FFFFFF',
        },
      })

      setQrData(dataUrl)
      setSelectedQR(link)
      setNotice('QR code generated successfully!')
    } catch (error) {
      console.error('QR generation error:', error)
      setNotice('Unable to generate QR code. Please try again.')
    } finally {
      setGeneratingQR(null)
    }
  }

  // Download QR code as PNG
  const downloadQR = () => {
    if (!qrData || !selectedQR) return

    const anchor = document.createElement('a')
    anchor.href = qrData
    anchor.download = `LinkPulse-QR-${selectedQR.id}.png`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)

    setNotice('QR code downloaded successfully!')
  }

  const filteredLinks = links.filter(
    (link) =>
      link.original.toLowerCase().includes(search.toLowerCase()) ||
      link.short.toLowerCase().includes(search.toLowerCase())
  )

  const totalClicks = links.reduce(
    (sum, link) => sum + link.clicks,
    0
  )

  const activeLinks = links.filter(
    (link) => link.status === 'Active'
  ).length

  const pageTitles = {
    dashboard: 'Dashboard',
    links: 'My Links',
    analytics: 'Analytics',
    qr: 'QR Codes',
    settings: 'Settings',
  }

  return (
    <div className="app-shell">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">↗</div>
          <span>
            Link<span className="brand-blue">Pulse</span>
          </span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-nav">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'selected' : ''}`}
              onClick={() => {
                setPage(item.id)
                setNotice('')
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {page === item.id && <span className="active-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="workspace-label">PREFERENCES</div>

          <button
            className={`nav-item ${page === 'settings' ? 'selected' : ''}`}
            onClick={() => setPage('settings')}
          >
            <span className="nav-icon">⚙</span>
            Settings
          </button>

          <div className="sidebar-profile">
            <div className="avatar">D</div>
            <div className="profile-info">
              <strong>My Account</strong>
              <span>Free Plan</span>
            </div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-area">

        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span>
            <strong>{pageTitles[page]}</strong>
          </div>

          <div className="topbar-right">
            <span className="status-label">
              <span /> System Online
            </span>
            <button className="notification">♧</button>
            <div className="avatar top-avatar">D</div>
          </div>
        </header>

        <div className="page-content">

          <div className="page-heading">
            <div>
              <h1>{pageTitles[page]}</h1>
              <p>
                {page === 'dashboard' && 'Here is what is happening with your links today.'}
                {page === 'links' && 'Create, organize and manage all your shortened URLs.'}
                {page === 'analytics' && 'Understand how your audience interacts with your links.'}
                {page === 'qr' && 'Generate, preview and download QR codes for your shortened URLs.'}
                {page === 'settings' && 'Manage your account and preferences.'}
              </p>
            </div>

            <button className="primary-button" onClick={() => setPage('links')}>
              + Create New Link
            </button>
          </div>

          {notice && (
            <div className="notice">
              {notice}
              <button onClick={() => setNotice('')}>×</button>
            </div>
          )}

          {page === 'dashboard' && (
            <>
              <section className="welcome-banner">
                <div>
                  <span className="welcome-tag">YOUR LINK WORKSPACE</span>
                  <h2>Make every link <span>count.</span></h2>
                  <p>Shorten your URLs, share them anywhere and track every click.</p>
                  <button onClick={() => setPage('links')}>Manage your links →</button>
                </div>
                <div className="banner-decoration">↗</div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total Links</span>
                    <span className="stat-icon blue-icon">↗</span>
                  </div>
                  <h2>{links.length}</h2>
                  <small>Links saved in MongoDB</small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total Clicks</span>
                    <span className="stat-icon purple-icon">◎</span>
                  </div>
                  <h2>{totalClicks.toLocaleString()}</h2>
                  <small>Across all links</small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Active Links</span>
                    <span className="stat-icon green-icon">✓</span>
                  </div>
                  <h2>{activeLinks}</h2>
                  <small>Currently active links</small>
                </div>
              </section>

              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Recent Links</h3>
                    <p>Your recently created short URLs</p>
                  </div>
                  <button className="text-button" onClick={() => setPage('links')}>
                    View all links →
                  </button>
                </div>

                {loading ? (
                  <div className="no-links">Loading saved links...</div>
                ) : (
                  <LinkTable
                    links={links.slice(0, 4)}
                    onCopy={copyLink}
                    onDelete={deleteLink}
                    deletingId={deletingId}
                  />
                )}
              </section>

              <div className="bottom-grid">
                <div className="content-card quick-card">
                  <h3>Quick Create</h3>
                  <p>Paste a long URL to create a short link.</p>

                  <form className="create-form" onSubmit={createLink}>
                    <input
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://example.com/your-long-url"
                    />
                    <button className="primary-button" type="submit" disabled={creating}>
                      {creating ? 'Creating...' : 'Shorten URL'}
                    </button>
                  </form>
                </div>

                <div className="content-card tip-card">
                  <span className="tip-icon">✦</span>
                  <h3>Make links work smarter</h3>
                  <p>Use QR codes and analytics to understand how your audience engages with your content.</p>
                  <button className="text-button" onClick={() => setPage('analytics')}>
                    Explore analytics →
                  </button>
                </div>
              </div>
            </>
          )}

          {page === 'links' && (
            <section className="content-card">
              <div className="card-heading">
                <div>
                  <h3>All your links</h3>
                  <p>{links.length} links in your workspace</p>
                </div>
                <button className="text-button" onClick={refreshLinks}>↻ Refresh</button>
              </div>

              <form className="create-form links-create" onSubmit={createLink}>
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste your long URL here..."
                />
                <button type="submit" className="primary-button" disabled={creating}>
                  {creating ? 'Creating...' : '+ Shorten URL'}
                </button>
              </form>

              <div className="search-box">
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search your links..."
                />
              </div>

              {loading ? (
                <div className="no-links">Loading saved links...</div>
              ) : (
                <LinkTable
                  links={filteredLinks}
                  onCopy={copyLink}
                  onDelete={deleteLink}
                  deletingId={deletingId}
                />
              )}
            </section>
          )}

          {page === 'analytics' && (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <span>Total Clicks</span>
                  <h2>{totalClicks.toLocaleString()}</h2>
                  <small>From saved links</small>
                </div>
                <div className="stat-card">
                  <span>Average Clicks</span>
                  <h2>{links.length ? Math.round(totalClicks / links.length) : 0}</h2>
                  <small>Per link</small>
                </div>
                <div className="stat-card">
                  <span>Tracked Links</span>
                  <h2>{links.length}</h2>
                  <small>Saved in database</small>
                </div>
              </section>

              <section className="content-card analytics-card">
                <div className="card-heading">
                  <div>
                    <h3>Click activity</h3>
                    <p>Illustrative weekly activity preview</p>
                  </div>
                  <span className="period-label">Last 7 days</span>
                </div>

                <div className="chart-area">
                  {[35, 58, 43, 76, 54, 90, 68].map((height, i) => (
                    <div className="chart-column" key={i}>
                      <div className="chart-track">
                        <div className="chart-fill" style={{ height: `${height}%` }} />
                      </div>
                      <span>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Top performing links</h3>
                    <p>Ranked by recorded clicks</p>
                  </div>
                </div>
                <LinkTable
                  links={[...links].sort((a, b) => b.clicks - a.clicks)}
                  onCopy={copyLink}
                  onDelete={deleteLink}
                  deletingId={deletingId}
                />
              </section>
            </>
          )}

          {/* QR CODE GENERATOR PAGE */}
          {page === 'qr' && (
            <div className="qr-workspace">

              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h3>Your QR Code Generator</h3>
                    <p>Select any saved short link to create its QR code.</p>
                  </div>
                  <span className="period-label">{links.length} Saved Links</span>
                </div>

                {loading ? (
                  <div className="no-links">Loading your links...</div>
                ) : links.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">▦</div>
                    <h2>No links available</h2>
                    <p>Create a shortened URL first to generate its QR code.</p>
                    <button className="primary-button" onClick={() => setPage('links')}>
                      Create a link
                    </button>
                  </div>
                ) : (
                  <div className="qr-link-list">
                    {links.map((link) => (
                      <div className="qr-link-row" key={link.id}>
                        <div className="qr-link-details">
                          <strong>{link.short}</strong>
                          <span>{link.original}</span>
                        </div>
                        <button
                          className="primary-button"
                          disabled={generatingQR === link.id}
                          onClick={() => generateQR(link)}
                        >
                          {generatingQR === link.id
                            ? 'Generating...'
                            : selectedQR?.id === link.id
                              ? 'View QR'
                              : 'Generate QR →'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {selectedQR && qrData && (
                <section className="content-card qr-preview-card">
                  <div className="card-heading">
                    <div>
                      <h3>Your QR Code is Ready!</h3>
                      <p>Scan this code to open your shortened link.</p>
                    </div>
                    <span className="active-status">Generated</span>
                  </div>

                  <div className="qr-preview-content">
                    <div className="qr-image-container">
                      <img src={qrData} alt="Generated LinkPulse QR Code" />
                    </div>

                    <div className="qr-info">
                      <span className="welcome-tag">LINKPULSE QR CODE</span>
                      <h2>Scan. Connect. Go.</h2>
                      <p>Your QR code is ready to share. Anyone scanning it can access your shortened link.</p>

                      <div className="qr-short-link">
                        <strong>Short URL</strong>
                        <span>{selectedQR.short}</span>
                      </div>

                      <div className="qr-actions">
                        <button className="primary-button" onClick={downloadQR}>
                          ↓ Download PNG
                        </button>
                        <button className="text-button" onClick={() => copyLink(selectedQR.short)}>
                          Copy Short URL
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              )}

            </div>
          )}

          {page === 'settings' && (
            <section className="content-card settings-card">
              <h3>Account Settings</h3>
              <p>Manage your LinkPulse workspace profile.</p>

              <label>Display Name</label>
              <input defaultValue="My Account" />

              <label>Email Address</label>
              <input defaultValue="user@example.com" />

              <label>Current Plan</label>
              <div className="plan-box">
                Free Plan <span>Current plan</span>
              </div>

              <button className="primary-button" onClick={() => setNotice('Settings saved in this preview.')}>
                Save Changes
              </button>
            </section>
          )}

        </div>
      </main>
    </div>
  )
}

function LinkTable({ links, onCopy, onDelete, deletingId }) {
  if (!links.length) {
    return (
      <div className="no-links">
        No links found. Create your first short link!
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>LINK</th>
            <th>SHORT URL</th>
            <th>CLICKS</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {links.map((link) => (
            <tr key={link.id}>
              <td className="original-url">{link.original}</td>
              <td className="short-url">{link.short}</td>
              <td>{link.clicks.toLocaleString()}</td>
              <td>
                <span className="active-status">{link.status}</span>
              </td>
              <td>
                <div className="table-actions">
                  <button title="Copy" onClick={() => onCopy(link.short)}>
                    Copy
                  </button>
                  <button
                    title="Delete"
                    disabled={deletingId === link.id}
                    onClick={() => onDelete(link.id)}
                  >
                    {deletingId === link.id ? '...' : '×'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default App
