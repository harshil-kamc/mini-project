import pathlib
p=pathlib.Path('index.html')
s=p.read_text(encoding='utf-8', errors='ignore')
s=s.replace(
'''  <div id="loading-screen" class="loading-screen hidden" role="status" aria-live="polite" aria-hidden="true">
    <div class="loading-panel">
      <div class="loading-mark">MVSR</div>
      <div class="loading-spinner" aria-hidden="true"></div>
      <h2>Getting campus ready</h2>
      <p id="loading-status">Loading campus artwork...</p>
      <div class="loading-track" aria-hidden="true"><i></i></div>
    </div>
  </div>''',
'''  <div id="loading-screen" class="loading-screen hidden" role="status" aria-live="polite" aria-hidden="true">
    <div class="loading-shell">
      <div class="loading-brand">
        <div class="loading-mark">MVSR</div>
        <div class="loading-sub">College Life RPG</div>
      </div>
      <div class="loading-tip-box">
        <div class="loading-tip-label">Campus Tip</div>
        <p id="loading-tip">Explore the campus and talk to people to start your day.</p>
      </div>
      <div class="loading-progress">
        <div class="loading-meta">
          <span id="loading-status">Loading campus assets...</span>
          <span id="loading-percent">0%</span>
        </div>
        <div class="loading-track" aria-hidden="true"><i id="loading-fill"></i></div>
      </div>
    </div>
    <audio id="bgm" src="assets/audio/bg-music.mp3" loop preload="auto"></audio>
  </div>''')
p.write_text(s,encoding='utf-8')
print('ok')
