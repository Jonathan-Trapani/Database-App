import { useState, useEffect, useMemo } from 'react'

const SHEET_URL = "https://script.google.com/macros/s/AKfycbzGRqu6HKnV_lGFSKAEHOLoqWsm7iB6mltL-wcx1Be2BZUTKXRpwgMKRsoar1_9lH0a/exec"

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@300;400;500;600&family=JetBrains+Mono:ital,wght@0,300;0,400;0,600;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: #0d1117;
    color: #e6edf3;
    font-family: 'Fira Code', monospace;
    min-height: 100vh;
  }

  .app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 2.5rem 1.5rem;
    background: #0d1117;
  }

  .terminal-bar {
    width: min(560px, 95vw);
    background: #161b22;
    border: 1px solid #30363d;
    border-bottom: none;
    border-radius: 6px 6px 0 0;
    padding: 0.6rem 1rem;
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 0;
  }

  .dot { width: 12px; height: 12px; border-radius: 50%; }
  .dot-red    { background: #ff5f57; }
  .dot-yellow { background: #febc2e; }
  .dot-green  { background: #28c840; }

  .terminal-title {
    font-size: 0.68rem;
    color: #6e7681;
    margin-left: auto;
    margin-right: auto;
    letter-spacing: 0.05em;
  }

  .header {
    width: min(560px, 95vw);
    background: #161b22;
    border: 1px solid #30363d;
    border-top: none;
    padding: 1.5rem 1.5rem 1rem;
    margin-bottom: 0;
  }

  .prompt-line {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.75rem;
    color: #6e7681;
    margin-bottom: 0.4rem;
  }

  .prompt-line .prompt { color: #3fb950; }
  .prompt-line .cmd    { color: #79c0ff; }
  .prompt-line .arg    { color: #ffa657; }

  .header h1 {
    font-family: 'JetBrains Mono', monospace;
    font-size: clamp(1.4rem, 3vw, 2rem);
    font-weight: 600;
    letter-spacing: -0.02em;
    color: #e6edf3;
    margin-bottom: 0.3rem;
  }

  .header h1 .bracket { color: #f78166; }
  .header h1 .name    { color: #79c0ff; }
  .header h1 .dot-op  { color: #6e7681; }
  .header h1 .method  { color: #d2a8ff; }

  .subtitle {
    font-size: 0.68rem;
    color: #3fb950;
    letter-spacing: 0.05em;
  }

  .subtitle::before { content: '// '; color: #6e7681; }

  .controls-wrap {
    width: min(560px, 95vw);
    background: #161b22;
    border-left: 1px solid #30363d;
    border-right: 1px solid #30363d;
    padding: 0.75rem 1.5rem;
    border-bottom: 1px solid #21262d;
  }

  .controls {
    display: flex;
    gap: 0.6rem;
    flex-wrap: wrap;
  }

  .search-wrap {
    position: relative;
    flex: 1;
    min-width: 160px;
  }

  .search-prefix {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: #3fb950;
    font-size: 0.72rem;
    pointer-events: none;
    font-family: 'JetBrains Mono', monospace;
  }

  input[type="text"] {
    background: #0d1117;
    border: 1px solid #30363d;
    color: #e6edf3;
    font-family: 'Fira Code', monospace;
    font-size: 0.72rem;
    padding: 0.5rem 0.75rem 0.5rem 2.2rem;
    border-radius: 4px;
    outline: none;
    width: 100%;
    transition: border-color 0.15s;
  }

  input[type="text"]::placeholder { color: #484f58; }
  input[type="text"]:focus { border-color: #388bfd; box-shadow: 0 0 0 3px rgba(56,139,253,0.1); }

  select {
    background: #0d1117;
    border: 1px solid #30363d;
    color: #79c0ff;
    font-family: 'Fira Code', monospace;
    font-size: 0.68rem;
    padding: 0.5rem 0.6rem;
    border-radius: 4px;
    outline: none;
    cursor: pointer;
  }

  select:focus { border-color: #388bfd; }

  .table-wrap {
    width: min(560px, 95vw);
    background: #161b22;
    border: 1px solid #30363d;
    border-top: none;
    border-radius: 0 0 6px 6px;
    overflow: hidden;
    margin-bottom: 2rem;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.78rem;
  }

  thead tr {
    background: #21262d;
    border-bottom: 1px solid #30363d;
  }

  th {
    color: #7d8590;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.6rem 1.25rem;
    text-align: left;
    font-weight: 400;
    cursor: pointer;
    white-space: nowrap;
    user-select: none;
    transition: color 0.15s;
  }

  th:hover { color: #e6edf3; }
  th.sorted { color: #79c0ff; }

  .sort-icon {
    margin-left: 4px;
    opacity: 0.4;
    font-size: 0.6rem;
  }

  th.sorted .sort-icon { opacity: 1; }

  tbody tr {
    border-bottom: 1px solid #21262d;
    transition: background 0.1s;
  }

  tbody tr:last-child { border-bottom: none; }
  tbody tr:hover { background: #1c2128; }

  td {
    padding: 0.7rem 1.25rem;
    color: #e6edf3;
    vertical-align: middle;
  }

  td.rank {
    font-family: 'JetBrains Mono', monospace;
    color: #6e7681;
    font-size: 0.72rem;
    width: 56px;
    text-align: right;
    padding-right: 0.5rem;
  }

  td.rank::before { content: '#'; color: #484f58; }

  td.lang-name {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.88rem;
    font-weight: 500;
    color: #79c0ff;
    padding-left: 0.75rem;
  }

  td.lang-name::before {
    content: 'const ';
    color: #ff7b72;
    font-weight: 300;
  }

  td.lang-name::after {
    content: ';';
    color: #6e7681;
  }

  .line-num {
    display: inline-block;
    min-width: 1.5rem;
    color: #484f58;
    font-size: 0.68rem;
    margin-right: 0.5rem;
    text-align: right;
    user-select: none;
  }

  .loading {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.75rem;
    color: #3fb950;
    letter-spacing: 0.05em;
    animation: blink 1s step-end infinite;
  }

  .loading::before { content: '> '; color: #6e7681; }
  .loading::after  { content: '_'; animation: blink 1s step-end infinite; }

  @keyframes blink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0; }
  }

  .error {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.72rem;
    color: #f85149;
    text-align: left;
    max-width: 500px;
    line-height: 1.7;
    background: #161b22;
    border: 1px solid #f8514930;
    border-left: 3px solid #f85149;
    padding: 1rem 1.25rem;
    border-radius: 4px;
  }

  .error .err-label {
    color: #f85149;
    font-weight: 600;
    display: block;
    margin-bottom: 0.5rem;
  }

  .empty {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.72rem;
    color: #484f58;
    padding: 2rem;
    text-align: center;
  }

  .empty::before { content: '// '; }

  .footer-line {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.62rem;
    color: #484f58;
    letter-spacing: 0.05em;
  }
`

export default function App() {
  const [rows, setRows]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [query, setQuery]     = useState('')
  const [sortCol, setSortCol] = useState('rank')
  const [sortDir, setSortDir] = useState('asc')

  useEffect(() => {
    const url = `${SHEET_URL}?t=${Date.now()}`
    fetch(url, { redirect: 'follow' })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status} — check your Apps Script deployment settings`)
        return res.text()
      })
      .then(text => {
        let data
        try {
          data = JSON.parse(text)
        } catch {
          throw new Error(`Response is not valid JSON. Got: "${text.slice(0, 120)}…"`)
        }
        const raw = data.cards ?? data.rows ?? (Array.isArray(data) ? data : null)
        if (!raw) throw new Error(`No data array found. Keys returned: ${Object.keys(data).join(', ')}`)
        const formatted = raw.map((r, i) => ({
          rank:     Number(r.ranking ?? r.rank) || i + 1,
          language: r.lang || r.language || '—',
        }))
        setRows(formatted)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const visible = useMemo(() => {
    const q = query.toLowerCase()
    const filtered = rows.filter(r => r.language.toLowerCase().includes(q))
    return [...filtered].sort((a, b) => {
      let av = sortCol === 'rank' ? a.rank : a.language.toLowerCase()
      let bv = sortCol === 'rank' ? b.rank : b.language.toLowerCase()
      return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1)
    })
  }, [rows, query, sortCol, sortDir])

  const handleSort = (col) => {
    if (col === sortCol) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('asc') }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="app">

        <div className="terminal-bar">
          <span className="dot dot-red" />
          <span className="dot dot-yellow" />
          <span className="dot dot-green" />
          <span className="terminal-title">languages.db — zsh</span>
        </div>

        <div className="header">
          <p className="prompt-line">
            <span className="prompt">~ $ </span>
            <span className="cmd">query</span>
            {' '}
            <span className="arg">--source</span>
            {' languages.db'}
          </p>
          <h1>
            <span className="bracket">[</span>
            <span className="name">lang</span>
            <span className="dot-op">.</span>
            <span className="method">db</span>
            <span className="bracket">]</span>
          </h1>
          {!loading && !error && (
            <p className="subtitle">{rows.length} records found</p>
          )}
        </div>

        {loading && <p className="loading">fetching records</p>}

        {error && (
          <div className="error">
            <span className="err-label">✖ Error</span>
            <pre style={{ whiteSpace: 'pre-wrap' }}>{error}</pre>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="controls-wrap">
              <div className="controls">
                <div className="search-wrap">
                  <span className="search-prefix">/</span>
                  <input
                    type="text"
                    placeholder="filter languages..."
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                  />
                </div>
                <select value={sortCol} onChange={e => setSortCol(e.target.value)}>
                  <option value="rank">order: rank</option>
                  <option value="language">order: name</option>
                </select>
                <select value={sortDir} onChange={e => setSortDir(e.target.value)}>
                  <option value="asc">asc</option>
                  <option value="desc">desc</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th
                      style={{ width: 56 }}
                      className={sortCol === 'rank' ? 'sorted' : ''}
                      onClick={() => handleSort('rank')}
                    >
                      idx<span className="sort-icon">{sortCol === 'rank' ? (sortDir === 'asc' ? '▲' : '▼') : '▲'}</span>
                    </th>
                    <th
                      className={sortCol === 'language' ? 'sorted' : ''}
                      onClick={() => handleSort('language')}
                    >
                      identifier<span className="sort-icon">{sortCol === 'language' ? (sortDir === 'asc' ? '▲' : '▼') : '▲'}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="empty">no results match filter</td>
                    </tr>
                  ) : visible.map(r => (
                    <tr key={r.rank}>
                      <td className="rank">{r.rank}</td>
                      <td className="lang-name">{r.language}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="footer-line">// {visible.length} of {rows.length} records shown</p>
          </>
        )}
      </div>
    </>
  )
}