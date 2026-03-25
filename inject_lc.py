import re

with open('script.js', 'r', encoding='utf-8') as f:
    src = f.read()

NEW_BLOCK = '''/* ══════════════════════════════════════════════════════════
   9. LIVE LEETCODE STATS with PIE CHART
   ══════════════════════════════════════════════════════════ */
async function fetchLeetCodeStats() {
  const container = document.getElementById('leetcode-stats');
  if (!container) return;

  const username = 'priyanshusingh_01';
  const API_URL  = `https://leetcode-stats-api.herokuapp.com/${username}`;

  try {
    const res = await fetch(API_URL, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error('LeetCode API error');
    const d = await res.json();
    if (d.status === 'error') throw new Error(d.message);

    const total  = d.totalSolved  ?? 0;
    const easy   = d.easySolved   ?? 0;
    const medium = d.mediumSolved ?? 0;
    const hard   = d.hardSolved   ?? 0;
    const accept = d.acceptanceRate != null ? d.acceptanceRate.toFixed(1) + '%' : '-';
    const rank   = d.ranking       != null ? '#' + d.ranking.toLocaleString() : '-';

    const r = 54, cx = 64, cy = 64, C = 2 * Math.PI * r;
    const eLen = total > 0 ? C * (easy / total) : 0;
    const mLen = total > 0 ? C * (medium / total) : 0;
    const hLen = total > 0 ? C * (hard / total) : 0;
    const eOff = -(C * 0.25);
    const mOff = eOff - eLen;
    const hOff = mOff - mLen;

    container.innerHTML = `
      <div class="lc-layout">
        <div class="lc-chart-wrap">
          <svg viewBox="0 0 128 128" class="lc-donut">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="14"/>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#22c55e" stroke-width="14"
              stroke-dasharray="${eLen} ${C - eLen}" stroke-dashoffset="${eOff}" stroke-linecap="round"/>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f59e0b" stroke-width="14"
              stroke-dasharray="${mLen} ${C - mLen}" stroke-dashoffset="${mOff}" stroke-linecap="round"/>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ef4444" stroke-width="14"
              stroke-dasharray="${hLen} ${C - hLen}" stroke-dashoffset="${hOff}" stroke-linecap="round"/>
            <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="22" font-weight="800" fill="var(--text)">${total}</text>
            <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="9" fill="var(--muted)">Solved</text>
          </svg>
        </div>
        <div class="lc-right">
          <div class="lc-meta">Acceptance <strong>${accept}</strong> &nbsp; Rank <strong>${rank}</strong></div>
          <div class="lc-rows">
            <div class="lc-row">
              <span class="lc-dot" style="background:#22c55e"></span>
              <span class="lc-rowlabel">Easy</span>
              <span class="lc-rowval" style="color:#22c55e">${easy}</span>
            </div>
            <div class="lc-row">
              <span class="lc-dot" style="background:#f59e0b"></span>
              <span class="lc-rowlabel">Medium</span>
              <span class="lc-rowval" style="color:#f59e0b">${medium}</span>
            </div>
            <div class="lc-row">
              <span class="lc-dot" style="background:#ef4444"></span>
              <span class="lc-rowlabel">Hard</span>
              <span class="lc-rowval" style="color:#ef4444">${hard}</span>
            </div>
          </div>
          <a href="https://leetcode.com/${username}" target="_blank" class="lc-link">View Profile</a>
        </div>
      </div>`;
  } catch (_) {
    container.innerHTML = `<p class="stat-err">Live data unavailable.</p>
      <a href="https://leetcode.com/${username}" target="_blank" class="lc-link">View LeetCode Profile</a>`;
  }
}'''

# Replace the entire fetchLeetCodeStats function
pattern = r'/\* .*?9\. LIVE LEETCODE STATS.*?\*/(.*?)^async function fetchLeetCodeStats\(\).*?^\}'
result = re.sub(pattern, NEW_BLOCK, src, count=1, flags=re.DOTALL | re.MULTILINE)

if result == src:
    # Alternative: find function by name and replace to next top-level function
    start = src.find('/* ══════════════════════════════════════════════════════════\n   9. LIVE LEETCODE STATS')
    end = src.find('\n/* ══════════════════════════════════════════════════════════\n   9. LIVE', start + 10)
    if end == -1:
        end = src.find('\n/* ══════════════════════════════════════════════════════════\n   10.', start)
    if start != -1 and end != -1:
        result = src[:start] + NEW_BLOCK + '\n' + src[end:]
        print(f'Replaced chars {start}-{end}')
    else:
        print('ERROR: Could not locate block')
        exit(1)

with open('script.js', 'w', encoding='utf-8') as f:
    f.write(result)
print('Done!')
