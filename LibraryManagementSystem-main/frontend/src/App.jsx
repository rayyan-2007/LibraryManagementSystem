@import url("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap");

/* =========================================================
   PAGETURN: "AURORA LIBRARY" THEME
   Glass cards, soft glow, emerald + apricot.
   Change the variables below to re-skin the whole app.
   ========================================================= */

:root {
  color-scheme: light;

  --font-body: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-display: "Fraunces", Georgia, serif;

  /* surfaces */
  --bg: #f1f6f2;
  --surface: rgba(255, 255, 255, 0.7);
  --surface-solid: #ffffff;
  --surface-2: rgba(240, 246, 241, 0.85);
  --field: rgba(255, 255, 255, 0.78);
  --tint: rgba(31, 122, 90, 0.09);
  --glass: rgba(241, 246, 242, 0.72);
  --highlight: rgba(255, 255, 255, 0.85);

  /* text + lines */
  --ink: #12231b;
  --muted: #536559;
  --subtle: #82938a;
  --border: rgba(18, 60, 44, 0.1);
  --border-strong: rgba(18, 60, 44, 0.2);
  --glass-border: rgba(255, 255, 255, 0.8);

  /* brand */
  --primary: #1f7a5a;
  --primary-strong: #135540;
  --grad-primary: linear-gradient(135deg, #2a9a72 0%, #145a42 100%);
  --on-primary: #ffffff;
  --accent: #e8702f;
  --accent-soft: rgba(232, 112, 47, 0.14);
  --ring: rgba(31, 122, 90, 0.24);

  /* glow colours */
  --glow-green: rgba(45, 190, 135, 0.42);
  --glow-amber: rgba(250, 140, 70, 0.4);
  --glow-violet: rgba(130, 100, 240, 0.3);
  --aurora-1: rgba(52, 211, 153, 0.24);
  --aurora-2: rgba(251, 146, 60, 0.2);
  --aurora-3: rgba(99, 102, 241, 0.13);

  /* sidebar */
  --side-1: #11402f;
  --side-2: #07201a;

  /* shadows */
  --shadow-sm:
    0 1px 2px rgba(12, 48, 34, 0.06), 0 10px 26px -10px rgba(12, 48, 34, 0.14);
  --shadow-md:
    0 2px 4px rgba(12, 48, 34, 0.05), 0 22px 48px -16px rgba(12, 48, 34, 0.26);
  --shadow-lg: 0 34px 90px -22px rgba(8, 36, 26, 0.45);

  /* status colours */
  --ok: #11704c;
  --ok-bg: rgba(20, 165, 112, 0.15);
  --warn: #965600;
  --warn-bg: rgba(245, 158, 11, 0.2);
  --bad: #b3302a;
  --bad-bg: rgba(239, 68, 68, 0.14);
  --info: #1d5d8a;
  --info-bg: rgba(56, 152, 220, 0.16);
  --violet: #5a44b0;
  --violet-bg: rgba(130, 100, 240, 0.16);

  --radius: 18px;
}

/* ---------- dark: "midnight emerald" ---------- */
:root[data-theme="dark"] {
  color-scheme: dark;

  --bg: #05100b;
  --surface: rgba(19, 38, 30, 0.58);
  --surface-solid: #0f211a;
  --surface-2: rgba(255, 255, 255, 0.045);
  --field: rgba(255, 255, 255, 0.05);
  --tint: rgba(74, 222, 157, 0.09);
  --glass: rgba(5, 16, 11, 0.72);
  --highlight: rgba(255, 255, 255, 0.07);

  --ink: #ebf6ef;
  --muted: #a5baae;
  --subtle: #6f877a;
  --border: rgba(255, 255, 255, 0.08);
  --border-strong: rgba(255, 255, 255, 0.17);
  --glass-border: rgba(255, 255, 255, 0.09);

  --primary: #4ade9d;
  --primary-strong: #25c486;
  --grad-primary: linear-gradient(135deg, #63efb3 0%, #1fbf82 100%);
  --on-primary: #04170f;
  --accent: #ff9b63;
  --accent-soft: rgba(255, 155, 99, 0.16);
  --ring: rgba(74, 222, 157, 0.3);

  --glow-green: rgba(74, 222, 157, 0.5);
  --glow-amber: rgba(255, 155, 99, 0.45);
  --glow-violet: rgba(160, 130, 255, 0.4);
  --aurora-1: rgba(52, 211, 153, 0.16);
  --aurora-2: rgba(251, 146, 60, 0.11);
  --aurora-3: rgba(99, 102, 241, 0.16);

  --side-1: #0b1d16;
  --side-2: #040c09;

  --shadow-sm:
    0 1px 2px rgba(0, 0, 0, 0.4), 0 10px 26px -10px rgba(0, 0, 0, 0.5);
  --shadow-md:
    0 2px 4px rgba(0, 0, 0, 0.4), 0 22px 48px -16px rgba(0, 0, 0, 0.65);
  --shadow-lg: 0 34px 90px -22px rgba(0, 0, 0, 0.8);

  --ok: #8fe3b4;
  --ok-bg: rgba(74, 222, 157, 0.15);
  --warn: #f5cb7a;
  --warn-bg: rgba(245, 180, 60, 0.16);
  --bad: #ff9d94;
  --bad-bg: rgba(255, 110, 100, 0.16);
  --info: #8fcbf0;
  --info-bg: rgba(90, 170, 235, 0.17);
  --violet: #c4b6ff;
  --violet-bg: rgba(150, 120, 255, 0.18);
}

/* ---------- base ---------- */
* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  display: block;
  margin: 0;
  min-width: 320px;
  font-family: var(--font-body);
  color: var(--ink);
  background: var(--bg);
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  transition:
    background-color 0.4s,
    color 0.4s;
}

#root {
  max-width: none;
  margin: 0;
  padding: 0;
  text-align: left;
}

/* Aurora glow that drifts slowly behind everything */
body::before {
  content: "";
  position: fixed;
  inset: -10%;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(620px 460px at 12% 8%, var(--aurora-1), transparent 70%),
    radial-gradient(560px 440px at 92% 14%, var(--aurora-2), transparent 70%),
    radial-gradient(700px 520px at 70% 100%, var(--aurora-3), transparent 70%),
    radial-gradient(520px 420px at 0% 96%, var(--aurora-1), transparent 70%);
  animation: aurora 26s ease-in-out infinite alternate;
}

::selection {
  background: var(--accent);
  color: #fff;
}

h1,
h2,
h3 {
  font-family: var(--font-display);
  font-weight: 600;
  letter-spacing: -0.02em;
}

button,
input,
select {
  font: inherit;
  color: inherit;
}

button {
  cursor: pointer;
  transition:
    background 0.25s,
    color 0.25s,
    border-color 0.25s,
    box-shadow 0.3s,
    transform 0.25s;
}

button:active {
  transform: translateY(1px) scale(0.985);
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.muted {
  color: var(--muted);
}

.eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2.2px;
  color: var(--accent);
}

/* thin scrollbars */
* {
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
}

/* ---------- animations ---------- */
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateX(26px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes aurora {
  from {
    transform: translate3d(0, 0, 0) scale(1);
  }
  to {
    transform: translate3d(2%, -3%, 0) scale(1.08);
  }
}

@keyframes float {
  from {
    transform: translateY(0) rotate(-6deg);
  }
  to {
    transform: translateY(-7px) rotate(-3deg);
  }
}

@keyframes ring-drift {
  from {
    transform: translate(0, 0) rotate(0deg);
  }
  to {
    transform: translate(-18px, -26px) rotate(8deg);
  }
}

@keyframes pulse-glow {
  0%,
  100% {
    box-shadow:
      0 8px 22px -6px var(--glow-amber),
      0 0 0 0 transparent;
  }
  50% {
    box-shadow:
      0 8px 30px -4px var(--glow-amber),
      0 0 0 6px rgba(255, 255, 255, 0.04);
  }
}

/* ---------- brand ---------- */
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #f6faf5;
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.brand-icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  color: #fff;
  background: linear-gradient(135deg, #ff9a5c, #e0602a);
  box-shadow:
    0 8px 22px -4px var(--glow-amber),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
  transition: transform 0.35s ease;
}

.brand-icon:hover {
  transform: rotate(-8deg) scale(1.08);
}

.brand-icon svg {
  width: 21px;
}

/* =========================================================
   LOGIN
   ========================================================= */
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  overflow: hidden;
}

.login-art {
  position: relative;
  overflow: hidden;
  padding: 48px 64px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #f1f7ee;
  background:
    radial-gradient(
      560px 420px at 88% 8%,
      rgba(255, 150, 90, 0.34),
      transparent 65%
    ),
    radial-gradient(
      520px 420px at 6% 96%,
      rgba(52, 211, 153, 0.22),
      transparent 65%
    ),
    linear-gradient(155deg, #1d5a43 0%, #0e2e23 55%, #07180f 100%);
}

.login-art::before,
.login-art::after {
  content: "";
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.login-art::before {
  width: 560px;
  height: 560px;
  right: -190px;
  bottom: -210px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  animation: ring-drift 12s ease-in-out infinite alternate;
}

.login-art::after {
  width: 340px;
  height: 340px;
  right: -60px;
  bottom: -80px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.07),
    transparent 70%
  );
  animation: ring-drift 9s ease-in-out infinite alternate-reverse;
}

.login-art > * {
  position: relative;
  z-index: 1;
}

.login-art .eyebrow {
  color: #ffc58a;
}

.art-copy {
  max-width: 560px;
  animation: rise 0.9s ease both;
}

.art-copy h1 {
  margin: 18px 0 20px;
  font-size: clamp(40px, 5vw, 66px);
  line-height: 1.04;
  color: #fffaf0;
  text-shadow: 0 6px 34px rgba(0, 0, 0, 0.25);
}

.art-copy p {
  margin: 0;
  max-width: 430px;
  color: #d3e0d2;
  font-size: 16px;
  line-height: 1.7;
}

.art-bottom {
  color: #a9bfae;
  font-size: 13px;
  font-style: italic;
  font-family: var(--font-display);
}

.login-panel {
  position: relative;
  padding: 48px clamp(28px, 7vw, 110px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 16px;
  text-align: center;
  background: var(--surface);
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);
  animation: rise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

.login-panel > * {
  width: 100%;
  max-width: 440px;
  margin-inline: auto;
}

.login-panel h2 {
  margin: 0;
  font-size: 40px;
  letter-spacing: -0.03em;
}

.login-panel p {
  margin: 0;
}

.login-panel .muted {
  margin-bottom: 8px;
  font-size: 14px;
  line-height: 1.7;
}

.login-panel .eyebrow,
.login-panel h2,
.login-panel .muted,
.login-panel .login-foot {
  display: block;
  width: 100%;
  max-width: 440px;
  margin-inline: auto;
  text-align: center;
}

.login-foot {
  margin-top: 6px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  color: var(--subtle);
  font-size: 12px;
}

.mobile-brand {
  display: none;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--primary);
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 700;
}

.alert {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 15px;
  border: 1px solid var(--bad-bg);
  border-radius: 14px;
  font-size: 13px;
  font-weight: 500;
  text-align: left;
}

.alert.error {
  color: var(--bad);
  background: var(--bad-bg);
}

/* ---------- forms ---------- */
.login-panel label,
.modal label {
  display: grid;
  gap: 8px;
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-align: left;
}

input,
select {
  width: 100%;
  height: 48px;
  padding: 0 15px;
  border: 1px solid var(--border);
  border-radius: 14px;
  color: var(--ink);
  background: var(--field);
  font-size: 14px;
  font-weight: 500;
  outline: 0;
  box-shadow: inset 0 1px 0 var(--highlight);
  transition:
    border-color 0.25s,
    box-shadow 0.3s,
    background 0.25s,
    transform 0.25s;
}

select option {
  color: var(--ink);
  background: var(--surface-solid);
}

input::placeholder {
  color: var(--subtle);
  font-weight: 400;
}

input:hover,
select:hover {
  border-color: var(--border-strong);
}

input:focus,
select:focus {
  border-color: var(--primary);
  background: var(--surface-solid);
  box-shadow:
    0 0 0 4px var(--ring),
    0 10px 26px -10px var(--glow-green);
}

.hint {
  color: var(--subtle);
  font-weight: 400;
  font-size: 11.5px;
}

/* ---------- buttons ---------- */
.primary {
  position: relative;
  overflow: hidden;
  height: 46px;
  padding: 0 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: 14px;
  color: var(--on-primary);
  background: var(--grad-primary);
  font-size: 13.5px;
  font-weight: 700;
  box-shadow:
    0 10px 26px -8px var(--glow-green),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

/* shine that sweeps across on hover */
.primary::after {
  content: "";
  position: absolute;
  top: 0;
  left: -120%;
  width: 60%;
  height: 100%;
  background: linear-gradient(
    100deg,
    transparent,
    rgba(255, 255, 255, 0.32),
    transparent
  );
  transform: skewX(-20deg);
  transition: left 0.7s ease;
}

.primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow:
    0 16px 34px -8px var(--glow-green),
    0 0 0 1px rgba(255, 255, 255, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.primary:hover:not(:disabled)::after {
  left: 150%;
}

.primary.full {
  width: 100%;
  height: 52px;
  margin-top: 4px;
  padding: 0 22px;
  justify-content: space-between;
}

.secondary {
  height: 46px;
  padding: 0 22px;
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  color: var(--muted);
  background: transparent;
  font-size: 13.5px;
  font-weight: 600;
}

.secondary:hover {
  color: var(--ink);
  background: var(--surface-2);
}

.text-btn {
  border: 0;
  background: none;
  color: var(--accent);
  font-size: 12.5px;
  font-weight: 700;
  white-space: nowrap;
}

.text-btn:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.icon-btn,
.mobile-menu {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 13px;
  color: var(--muted);
  background: var(--surface);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.icon-btn:hover,
.mobile-menu:hover {
  color: var(--accent);
  border-color: var(--accent);
  box-shadow: 0 8px 22px -6px var(--glow-amber);
}

.mobile-menu {
  display: none;
}

/* =========================================================
   APP SHELL
   ========================================================= */
.app-shell {
  min-height: 100vh;
  min-width: 0;
}

.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 30;
  width: 262px;
  padding: 30px 16px 18px;
  display: flex;
  flex-direction: column;
  color: #cddccf;
  background:
    radial-gradient(
      260px 320px at 0% 0%,
      rgba(52, 211, 153, 0.16),
      transparent 70%
    ),
    radial-gradient(
      260px 300px at 100% 100%,
      rgba(255, 150, 90, 0.12),
      transparent 70%
    ),
    linear-gradient(180deg, var(--side-1) 0%, var(--side-2) 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 14px 0 50px -20px rgba(4, 24, 16, 0.5);
}

.sidebar .brand {
  padding: 0 10px 40px;
}

.side-label {
  padding: 0 14px 12px;
  color: #7da28c;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2.2px;
}

.sidebar nav {
  display: grid;
  gap: 6px;
}

.nav-item {
  position: relative;
  width: 100%;
  padding: 13px 14px;
  display: flex;
  align-items: center;
  gap: 13px;
  border: 1px solid transparent;
  border-radius: 14px;
  text-align: left;
  color: #b4c9b9;
  background: transparent;
  font-size: 13.5px;
  font-weight: 600;
}

.nav-item:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.07);
  transform: translateX(3px);
}

.nav-item.active {
  color: #fff;
  border-color: rgba(255, 255, 255, 0.1);
  background: linear-gradient(
    100deg,
    rgba(74, 222, 157, 0.2),
    rgba(255, 255, 255, 0.05)
  );
  box-shadow:
    0 10px 28px -12px var(--glow-green),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.nav-item.active::before {
  content: "";
  position: absolute;
  left: -16px;
  top: 50%;
  width: 4px;
  height: 24px;
  border-radius: 0 5px 5px 0;
  background: var(--accent);
  box-shadow: 0 0 16px 2px var(--glow-amber);
  transform: translateY(-50%);
}

.sidebar-bottom {
  margin-top: auto;
}

.profile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.profile b,
.profile small {
  display: block;
}

.profile b {
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}

.profile small {
  margin-top: 3px;
  color: #8fb09b;
  font-size: 11px;
}

.avatar {
  width: 38px;
  height: 38px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(135deg, #ff9a5c, #e0602a);
  box-shadow:
    0 6px 18px -4px var(--glow-amber),
    0 0 0 2px rgba(255, 255, 255, 0.14);
  font-weight: 700;
}

.avatar.small {
  width: 40px;
  height: 40px;
}

.avatar.pale {
  color: var(--primary);
  background: var(--tint);
  box-shadow: none;
}

.logout {
  width: 100%;
  padding: 12px 10px;
  display: flex;
  align-items: center;
  gap: 11px;
  border: 0;
  border-radius: 12px;
  color: #b4c9b9;
  background: transparent;
  font-size: 13px;
  font-weight: 600;
}

.logout:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}

.main {
  max-width: 1700px;
  min-width: 0;
  min-height: 100vh;
  margin-left: 262px;
  padding: 0 40px 64px;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  min-height: 104px;
  margin: 0 -40px 26px;
  padding: 0 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  border-bottom: 1px solid var(--border);
  background: var(--glass);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
}

.crumb {
  color: var(--subtle);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
}

.crumb span {
  padding: 0 8px;
  color: var(--accent);
}

.topbar h1 {
  margin: 6px 0 0;
  font-size: 30px;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.today {
  color: var(--muted);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.global-search {
  width: min(280px, 26vw);
  height: 44px;
  padding: 0 15px;
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid var(--border);
  border-radius: 14px;
  color: var(--subtle);
  background: var(--surface);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition:
    border-color 0.25s,
    box-shadow 0.3s;
}

.global-search:focus-within {
  border-color: var(--primary);
  box-shadow:
    0 0 0 4px var(--ring),
    0 10px 28px -10px var(--glow-green);
}

.global-search input {
  height: auto;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  font-size: 12.5px;
}

.global-search input:focus {
  border: 0;
  background: transparent;
  box-shadow: none;
}

/* ---------- toast + loading ---------- */
.toast {
  position: fixed;
  top: 22px;
  right: 22px;
  z-index: 70;
  max-width: 360px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border: 1px solid var(--glass-border);
  border-left: 4px solid var(--primary);
  border-radius: 14px;
  color: var(--ink);
  background: var(--surface-solid);
  box-shadow:
    var(--shadow-md),
    0 0 40px -10px var(--glow-green);
  font-size: 13.5px;
  font-weight: 600;
  animation: slide-in 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

.toast.error {
  border-left-color: var(--bad);
  box-shadow:
    var(--shadow-md),
    0 0 40px -10px rgba(239, 68, 68, 0.45);
}

.toast button {
  border: 0;
  color: var(--muted);
  background: none;
  font-size: 20px;
  line-height: 1;
}

.loading {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 60;
  padding: 11px 17px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  color: var(--muted);
  background: var(--surface-solid);
  box-shadow:
    var(--shadow-md),
    0 0 30px -8px var(--glow-green);
  font-size: 12.5px;
  font-weight: 600;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--border-strong);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

/* =========================================================
   DASHBOARD
   ========================================================= */
.welcome {
  position: relative;
  overflow: hidden;
  margin-bottom: 22px;
  padding: 32px 36px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  border: 1px solid var(--glass-border);
  border-radius: 24px;
  background:
    radial-gradient(420px 220px at 100% 0%, var(--glow-amber), transparent 70%),
    radial-gradient(420px 240px at 0% 100%, var(--aurora-1), transparent 70%),
    var(--surface);
  backdrop-filter: blur(18px) saturate(150%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
  box-shadow:
    var(--shadow-sm),
    inset 0 1px 0 var(--highlight);
  animation: rise 0.55s both;
}

.welcome > * {
  position: relative;
  z-index: 1;
}

.welcome h2 {
  margin: 10px 0 6px;
  font-size: 30px;
}

.welcome p {
  margin: 0;
  color: var(--muted);
  font-size: 13.5px;
}

.welcome-mark {
  width: 74px;
  height: 74px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 24px;
  color: #fff;
  background: linear-gradient(135deg, #ff9a5c, #e0602a);
  box-shadow:
    0 16px 36px -8px var(--glow-amber),
    inset 0 1px 0 rgba(255, 255, 255, 0.45);
  animation: float 4.5s ease-in-out infinite alternate;
}

/* ---------- stat cards ---------- */
.stats {
  min-width: 0;
  margin-bottom: 22px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 16px;
}

.stat-card {
  position: relative;
  min-width: 0;
  min-height: 98px;
  padding: 22px;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  background: var(--surface);
  backdrop-filter: blur(16px) saturate(150%);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  box-shadow:
    var(--shadow-sm),
    inset 0 1px 0 var(--highlight);
  transition:
    transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
    box-shadow 0.35s;
  animation: rise 0.55s both;
}

/* glowing gradient edge that appears on hover */
.stat-card::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1.5px;
  border-radius: inherit;
  background: linear-gradient(
    135deg,
    var(--primary),
    transparent 45%,
    var(--accent)
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.35s;
}

.stat-card:nth-child(2) {
  animation-delay: 0.07s;
}

.stat-card:nth-child(3) {
  animation-delay: 0.14s;
}

.stat-card:nth-child(4) {
  animation-delay: 0.21s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow:
    var(--shadow-md),
    0 20px 50px -18px var(--glow-green);
}

.stat-card:hover::before {
  opacity: 1;
}

.stat-card span:not(.stat-icon) {
  display: block;
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 600;
}

.stat-card strong {
  display: block;
  margin-top: 5px;
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.02em;
}

.stat-icon {
  width: 54px;
  height: 54px;
  flex: none;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 17px;
  font-size: 19px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

.stat-icon.blue {
  color: var(--info);
  background: var(--info-bg);
  box-shadow:
    0 10px 24px -8px rgba(56, 152, 220, 0.6),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.stat-icon.orange {
  color: var(--accent);
  background: var(--accent-soft);
  box-shadow:
    0 10px 24px -8px var(--glow-amber),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.stat-icon.purple {
  color: var(--violet);
  background: var(--violet-bg);
  box-shadow:
    0 10px 24px -8px var(--glow-violet),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.stat-icon.red {
  color: var(--bad);
  background: var(--bad-bg);
  box-shadow:
    0 10px 24px -8px rgba(239, 68, 68, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.stat-icon.green {
  color: var(--ok);
  background: var(--ok-bg);
  box-shadow:
    0 10px 24px -8px var(--glow-green),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.content-grid {
  min-width: 0;
  margin-bottom: 22px;
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr);
  gap: 20px;
}

/* ---------- panels ---------- */
.panel,
.page-panel {
  min-width: 0;
  border: 1px solid var(--glass-border);
  border-radius: 22px;
  background: var(--surface);
  backdrop-filter: blur(16px) saturate(150%);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  box-shadow:
    var(--shadow-sm),
    inset 0 1px 0 var(--highlight);
  animation: rise 0.55s both;
}

.panel {
  padding: 24px;
}

.page-panel {
  padding: 28px;
}

.panel-head {
  margin-bottom: 18px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.panel-head h3 {
  margin: 0 0 4px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 21px;
}

.panel-head p {
  margin: 0;
  color: var(--muted);
  font-size: 12.5px;
}

.count {
  padding: 3px 12px;
  border-radius: 999px;
  color: var(--accent);
  background: var(--accent-soft);
  box-shadow: 0 0 18px -4px var(--glow-amber);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0;
}

/* ---------- quick actions ---------- */
.quick-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-panel .panel-head {
  margin-bottom: 6px;
}

.quick-action {
  width: 100%;
  padding: 14px;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 14px;
  border: 1px solid var(--border);
  border-radius: 18px;
  text-align: left;
  background: var(--surface-2);
}

.quick-action:hover {
  transform: translateX(5px);
  border-color: var(--primary);
  background: var(--surface-solid);
  box-shadow:
    var(--shadow-sm),
    0 14px 34px -14px var(--glow-green);
}

.quick-action b,
.quick-action small {
  display: block;
}

.quick-action b {
  font-size: 13.5px;
  font-weight: 700;
}

.quick-action small {
  margin-top: 2px;
  color: var(--muted);
  font-size: 11.5px;
}

.quick-icon {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.quick-icon svg {
  width: 19px;
  height: 19px;
}

.quick-icon.blue {
  color: var(--info);
  background: var(--info-bg);
}

.quick-icon.purple {
  color: var(--violet);
  background: var(--violet-bg);
}

.quick-icon.green {
  color: var(--ok);
  background: var(--ok-bg);
}

.arrow {
  color: var(--subtle);
  transition:
    transform 0.25s,
    color 0.25s;
}

.quick-action:hover .arrow {
  color: var(--accent);
  transform: translateX(5px);
}

/* =========================================================
   SEARCH + TABLES
   ========================================================= */
.searchbox {
  max-width: 100%;
  height: 48px;
  margin-bottom: 20px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--border);
  border-radius: 15px;
  color: var(--subtle);
  background: var(--field);
  transition:
    border-color 0.25s,
    box-shadow 0.3s,
    background 0.25s;
}

.searchbox:focus-within {
  border-color: var(--primary);
  background: var(--surface-solid);
  box-shadow:
    0 0 0 4px var(--ring),
    0 12px 30px -12px var(--glow-green);
}

.searchbox input {
  min-width: 0;
  height: auto;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}

.searchbox input:focus {
  border: 0;
  background: transparent;
  box-shadow: none;
}

.table-wrap {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  border-radius: 14px;
  -webkit-overflow-scrolling: touch;
}

table {
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
}

th {
  padding: 12px 14px;
  text-align: left;
  white-space: nowrap;
  color: var(--subtle);
  border-bottom: 1px solid var(--border-strong);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 1.6px;
}

td {
  padding: 14px;
  border-bottom: 1px solid var(--border);
  font-size: 13.5px;
  vertical-align: middle;
  overflow-wrap: break-word;
}

tbody tr {
  transition: background 0.25s;
}

tbody tr:hover {
  background: linear-gradient(90deg, var(--tint), transparent 85%);
}

tbody tr:last-child td {
  border-bottom: 0;
}

td small {
  display: block;
  margin-top: 2px;
  color: var(--subtle);
  font-size: 11.5px;
}

td b {
  font-weight: 700;
}

/* glossy book spines */
.book-cell {
  display: flex;
  align-items: center;
  gap: 13px;
}

.book-cover {
  position: relative;
  width: 38px;
  height: 50px;
  flex: none;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 4px 10px 10px 4px;
  color: #f8fff9;
  background: linear-gradient(135deg, #2a9a72, #11503b);
  box-shadow:
    inset 3px 0 0 rgba(0, 0, 0, 0.2),
    0 10px 20px -8px rgba(20, 110, 80, 0.6);
  transition: transform 0.3s;
}

.book-cover::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    115deg,
    rgba(255, 255, 255, 0.34),
    transparent 45%
  );
  pointer-events: none;
}

tbody tr:hover .book-cover {
  transform: translateY(-2px) rotate(-3deg);
}

tbody tr:nth-child(3n + 2) .book-cover {
  background: linear-gradient(135deg, #f58a4f, #c24f1c);
  box-shadow:
    inset 3px 0 0 rgba(0, 0, 0, 0.2),
    0 10px 20px -8px rgba(220, 100, 40, 0.6);
}

tbody tr:nth-child(3n + 3) .book-cover {
  background: linear-gradient(135deg, #6d7cf0, #3f43a8);
  box-shadow:
    inset 3px 0 0 rgba(0, 0, 0, 0.2),
    0 10px 20px -8px rgba(80, 90, 210, 0.6);
}

/* ---------- status pills ---------- */
.status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 13px;
  border-radius: 999px;
  white-space: nowrap;
  font-size: 11.5px;
  font-weight: 700;
}

.status::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px 1px currentColor;
}

.status.available {
  color: var(--ok);
  background: var(--ok-bg);
}

.status.issued {
  color: var(--warn);
  background: var(--warn-bg);
}

.status.overdue,
.status.unavailable {
  color: var(--bad);
  background: var(--bad-bg);
}

.status.returned {
  color: var(--info);
  background: var(--info-bg);
}

.actions {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 8px;
}

.actions button {
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 11px;
  color: var(--muted);
  background: var(--surface-2);
}

.actions button:hover {
  color: var(--primary);
  border-color: var(--primary);
  background: var(--surface-solid);
  box-shadow: 0 8px 20px -8px var(--glow-green);
}

.actions button:last-child:hover {
  color: var(--bad);
  border-color: var(--bad);
  background: var(--bad-bg);
  box-shadow: 0 8px 20px -8px rgba(239, 68, 68, 0.5);
}

.return-btn {
  padding: 8px 15px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
  border: 1px solid var(--primary);
  border-radius: 999px;
  color: var(--primary);
  background: transparent;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.return-btn:hover {
  color: var(--on-primary);
  background: var(--grad-primary);
  box-shadow: 0 10px 24px -8px var(--glow-green);
  transform: translateY(-1px);
}

.member-name {
  color: var(--ink);
  font-weight: 700;
}

.subline {
  display: block;
  color: var(--subtle);
  font-size: 11.5px;
  overflow-wrap: anywhere;
}

.person {
  min-width: 150px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.person > div {
  min-width: 0;
}

.person b,
.member-name {
  overflow-wrap: anywhere;
}

.page-panel .book-cell b {
  max-width: 260px;
  white-space: normal;
  line-height: 1.45;
}

/* ---------- empty state ---------- */
.empty {
  padding: 56px 16px !important;
  text-align: center;
}

tbody tr:hover .empty,
.empty:hover {
  background: transparent;
}

.empty-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 14px;
  display: grid;
  place-items: center;
  border-radius: 19px;
  color: var(--accent);
  background: var(--accent-soft);
  box-shadow: 0 12px 30px -10px var(--glow-amber);
}

.empty b {
  display: block;
  font-family: var(--font-display);
  font-size: 18px;
}

.empty small {
  margin-top: 4px;
  font-size: 12.5px;
}

/* =========================================================
   MODAL
   ========================================================= */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  padding: 20px;
  display: grid;
  place-items: center;
  background:
    radial-gradient(
      600px 400px at 50% 0%,
      rgba(52, 211, 153, 0.16),
      transparent 70%
    ),
    rgba(6, 18, 12, 0.58);
  backdrop-filter: blur(9px);
  -webkit-backdrop-filter: blur(9px);
  animation: rise 0.25s both;
}

.modal {
  position: relative;
  width: min(620px, 100%);
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  padding: 32px;
  border: 1px solid var(--glass-border);
  border-radius: 26px;
  background: var(--surface-solid);
  box-shadow:
    var(--shadow-lg),
    0 0 80px -20px var(--glow-green),
    inset 0 1px 0 var(--highlight);
  animation: pop 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

.modal-head {
  margin-bottom: 24px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.modal-head h2 {
  margin: 8px 0 0;
  font-size: 29px;
}

.modal form {
  width: 100%;
  display: grid;
  gap: 16px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: start;
  gap: 16px;
}

.form-grid .wide {
  grid-column: 1 / -1;
}

.modal label,
.modal input,
.modal select {
  min-width: 0;
  max-width: 100%;
}

.modal-actions {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* =========================================================
   RESPONSIVE
   ========================================================= */
@media (max-width: 1100px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .today {
    display: none;
  }

  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .login-art {
    display: none;
  }

  .mobile-brand {
    display: flex;
  }

  .login-panel {
    min-height: 100vh;
    background: transparent;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  .login-panel h2 {
    font-size: 34px;
  }

  .sidebar {
    width: 262px;
    max-width: 85vw;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }

  .sidebar.open {
    transform: none;
  }

  .main {
    width: 100%;
    margin-left: 0;
    padding: 0 18px 48px;
  }

  .topbar {
    min-height: 84px;
    margin: 0 -18px 20px;
    padding: 0 18px;
    gap: 12px;
  }

  .mobile-menu {
    display: grid;
    flex: none;
  }

  .crumb {
    display: none;
  }

  .topbar h1 {
    margin: 0;
    font-size: 22px;
  }

  .topbar > div:nth-child(2) {
    margin-right: auto;
  }

  .global-search {
    display: none;
  }

  .welcome {
    padding: 22px;
  }

  .welcome h2 {
    font-size: 22px;
  }

  .welcome-mark {
    display: none;
  }

  .panel,
  .page-panel {
    padding: 18px;
    border-radius: 18px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .modal {
    padding: 22px;
  }
}

@media (max-width: 720px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .stat-card {
    padding: 14px;
    gap: 10px;
  }

  .stat-icon {
    width: 42px;
    height: 42px;
  }

  .stat-card strong {
    font-size: 24px;
    overflow-wrap: anywhere;
  }
}

@media (max-width: 520px) {
  .welcome {
    align-items: flex-start;
  }

  .panel-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions button {
    width: 100%;
  }

  .modal-backdrop {
    padding: 10px;
  }

  .modal {
    max-height: calc(100vh - 20px);
    padding: 20px;
    border-radius: 20px;
  }

  .table-wrap table {
    min-width: 580px;
  }

  .top-actions .avatar {
    display: none;
  }
}

@media (max-width: 380px) {
  .stats {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
  }
}

/* =========================================================
   FILTERS + PAGINATION
   ========================================================= */
.filter-bar {
  margin-bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 14px;
}

.filter-bar label {
  min-width: 170px;
  flex: 1 1 170px;
  max-width: 240px;
  display: grid;
  gap: 6px;
  color: var(--muted);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.filter-bar select {
  height: 42px;
  font-size: 13px;
}

.clear-btn {
  height: 42px;
  padding: 0 6px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.pagination {
  margin-top: 20px;
  padding-top: 18px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  border-top: 1px solid var(--border);
}

.page-info {
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 500;
}

.page-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.page-buttons button {
  min-width: 38px;
  height: 38px;
  padding: 0 13px;
  border: 1px solid var(--border);
  border-radius: 11px;
  color: var(--muted);
  background: var(--surface-2);
  font-size: 12.5px;
  font-weight: 700;
}

.page-buttons button:hover:not(:disabled) {
  color: var(--primary);
  border-color: var(--primary);
  background: var(--surface-solid);
  box-shadow: 0 8px 20px -8px var(--glow-green);
}

.page-buttons .page-num.active {
  color: var(--on-primary);
  border-color: transparent;
  background: var(--grad-primary);
  box-shadow: 0 8px 22px -6px var(--glow-green);
}

.page-buttons .dots {
  padding: 0 4px;
  color: var(--subtle);
}

@media (max-width: 520px) {
  .filter-bar label {
    max-width: none;
    flex-basis: 100%;
  }

  .pagination {
    justify-content: center;
    text-align: center;
  }
}

/* =========================================================
   DASHBOARD CHARTS
   ========================================================= */
.charts-grid {
  min-width: 0;
  margin-bottom: 22px;
  display: grid;
  grid-template-columns: 1.15fr 1.25fr 1fr;
  gap: 20px;
}

.chart-card {
  min-width: 0;
}

.chart-empty {
  padding: 30px 0;
  text-align: center;
  font-size: 13px;
}

/* bar chart */
.bar-list {
  display: grid;
  gap: 14px;
}

.bar-row {
  display: grid;
  grid-template-columns: 92px 1fr 34px;
  align-items: center;
  gap: 12px;
}

.bar-label {
  overflow: hidden;
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bar-track {
  height: 12px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--tint);
}

.bar-fill {
  height: 100%;
  min-width: 6px;
  border-radius: 999px;
  animation: grow 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  transform-origin: left;
}

.bar-0 {
  background: linear-gradient(90deg, #2a9a72, #4ade9d);
  box-shadow: 0 0 14px -2px var(--glow-green);
}

.bar-1 {
  background: linear-gradient(90deg, #f58a4f, #ffb27d);
  box-shadow: 0 0 14px -2px var(--glow-amber);
}

.bar-2 {
  background: linear-gradient(90deg, #6d7cf0, #a29bff);
  box-shadow: 0 0 14px -2px var(--glow-violet);
}

.bar-3 {
  background: linear-gradient(90deg, #3898dc, #7cc6f5);
  box-shadow: 0 0 14px -2px rgba(56, 152, 220, 0.5);
}

.bar-value {
  text-align: right;
  font-size: 13px;
}

@keyframes grow {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

/* line chart */
.line-chart {
  width: 100%;
  height: auto;
  overflow: visible;
}

.area-stop-top {
  stop-color: var(--primary);
  stop-opacity: 0.35;
}

.area-stop-bottom {
  stop-color: var(--primary);
  stop-opacity: 0;
}

.grid-line {
  stroke: var(--border);
  stroke-dasharray: 3 4;
}

.line-path {
  fill: none;
  stroke: var(--primary);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 4px 8px var(--glow-green));
}

.line-dot {
  fill: var(--surface-solid);
  stroke: var(--primary);
  stroke-width: 2.5;
}

.dot-label {
  fill: var(--ink);
  font-size: 9px;
  font-weight: 700;
  text-anchor: middle;
}

.axis-label {
  fill: var(--subtle);
  font-size: 9px;
  font-weight: 600;
  text-anchor: middle;
}

/* donut chart */
.donut-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.donut {
  width: 150px;
  height: 150px;
  flex: none;
  transform: rotate(-90deg);
}

.donut-bg {
  fill: none;
  stroke: var(--tint);
  stroke-width: 12;
}

.donut-seg {
  fill: none;
  stroke-width: 12;
  stroke-linecap: butt;
}

.seg-returned {
  stroke: #3898dc;
  background: #3898dc;
}

.seg-issued {
  stroke: #e8a02f;
  background: #e8a02f;
}

.seg-overdue {
  stroke: #ef5a50;
  background: #ef5a50;
}

.donut-total,
.donut-sub {
  fill: var(--ink);
  text-anchor: middle;
  transform: rotate(90deg);
  transform-origin: 50px 50px;
}

.donut-total {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 700;
  dominant-baseline: central;
}

.donut-sub {
  fill: var(--muted);
  font-size: 7px;
}

.legend {
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
  list-style: none;
}

.legend li {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 600;
}

.legend li b {
  margin-left: auto;
  padding-left: 14px;
  color: var(--ink);
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: 0 0 10px 1px currentColor;
}

.legend-dot.seg-returned {
  color: #3898dc;
}

.legend-dot.seg-issued {
  color: #e8a02f;
}

.legend-dot.seg-overdue {
  color: #ef5a50;
}

@media (max-width: 1280px) {
  .charts-grid {
    grid-template-columns: 1fr 1fr;
  }

  .charts-grid .chart-card:last-child {
    grid-column: 1 / -1;
  }
}

@media (max-width: 760px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}