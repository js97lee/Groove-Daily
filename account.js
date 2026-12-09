import { createRemoteJWKSet, jwtVerify } from "./vendor/jose-verify.mjs";

const clientId = document.querySelector('meta[name="google-signin-client_id"]').content;
const sessionKey = "Groove-Daily.google-session.v1";
const keys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const dialog = document.getElementById("account-dialog");
const title = document.getElementById("account-title");
const status = document.getElementById("account-status");
const buttonHost = document.getElementById("google-signin");
const retry = document.getElementById("account-retry");
const signout = document.getElementById("account-signout");
const nonce = crypto.randomUUID();
let user = null;
let expiryTimer;
let sdkReady;
let view = 0;

async function verify(credential, expectedNonce) {
  const { payload } = await jwtVerify(credential, keys, {
    algorithms: ["RS256"],
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: clientId,
    requiredClaims: ["exp", "iat", "sub", "nonce"],
  });
  if (!expectedNonce || payload.nonce !== expectedNonce ||
      typeof payload.sub !== "string" || !payload.sub ||
      (payload.azp && payload.azp !== clientId)) {
    throw new Error("Invalid sign-in response");
  }
  return { name: payload.name || "Google 사용자", email: payload.email || "", expires: payload.exp * 1000 };
}

function clearSession() {
  user = null;
  clearTimeout(expiryTimer);
  try { sessionStorage.removeItem(sessionKey); } catch {}
  refreshTriggers();
}

function activate(profile) {
  user = profile;
  clearTimeout(expiryTimer);
  expiryTimer = setTimeout(checkExpiry, Math.max(0, user.expires - Date.now()));
  refreshTriggers();
}

function checkExpiry() {
  if (user && Date.now() >= user.expires) {
    clearSession();
    if (dialog.open) drawAccount();
  }
}

function refreshTriggers() {
  document.querySelectorAll("groove-account button").forEach(button => {
    button.textContent = user ? "내 계정" : "로그인";
    button.setAttribute("aria-label", user ? "내 Google 계정" : "Groove Daily 로그인");
  });
}

async function restoreSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey));
    if (saved) activate(await verify(saved.credential, saved.nonce));
  } catch { clearSession(); }
}

async function acceptCredential(response) {
  if (!dialog.open || user) return;
  const attempt = view;
  status.textContent = "Google 계정을 확인하고 있어요.";
  try {
    const profile = await verify(response.credential, nonce);
    if (attempt !== view || !dialog.open) return;
    activate(profile);
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify({ credential: response.credential, nonce }));
    } catch {}
    drawAccount();
    signout.focus();
  } catch {
    if (attempt === view && dialog.open) {
      status.textContent = "Google 계정을 확인하지 못했어요. 다시 로그인해 주세요.";
    }
  }
}

function loadGoogle() {
  if (!sdkReady) {
    sdkReady = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const timer = setTimeout(fail, 12000);
      function fail() {
        clearTimeout(timer);
        script.remove();
        reject(new Error("Google sign-in unavailable"));
      }
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onerror = fail;
      script.onload = () => {
        clearTimeout(timer);
        try {
          const id = window.google.accounts.id;
          id.initialize({ client_id: clientId, callback: acceptCredential, nonce,
            ux_mode: "popup", auto_select: false });
          resolve(id);
        } catch { fail(); }
      };
      document.head.append(script);
    }).catch(error => { sdkReady = undefined; throw error; });
  }
  return sdkReady;
}

async function drawAccount() {
  const attempt = ++view;
  buttonHost.replaceChildren();
  retry.hidden = true;
  signout.hidden = !user;
  title.textContent = user ? "내 Google 계정" : "Groove Daily 로그인";
  if (user) {
    status.textContent = [user.name, user.email].filter(Boolean).join(" · ");
    return;
  }
  status.textContent = "Google 로그인 버튼을 불러오는 중이에요.";
  try {
    const id = await loadGoogle();
    if (attempt !== view || !dialog.open) return;
    status.textContent = "Groove Daily에서 사용할 Google 계정을 선택해 주세요.";
    id.renderButton(buttonHost, { type: "standard", theme: "outline", shape: "pill",
      size: "large", text: "signin_with", locale: "ko", width: Math.min(295, buttonHost.clientWidth) });
  } catch {
    if (attempt !== view || !dialog.open) return;
    status.textContent = "Google에 연결하지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.";
    retry.hidden = false;
  }
}

const restored = restoreSession();
customElements.define("groove-account", class extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild || !clientId) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "account-trigger";
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-controls", dialog.id);
    button.addEventListener("click", async () => {
      await restored;
      checkExpiry();
      if (!dialog.open) dialog.showModal();
      drawAccount();
    });
    this.append(button);
    refreshTriggers();
  }
});

retry.addEventListener("click", drawAccount);
signout.addEventListener("click", () => {
  window.google?.accounts?.id?.disableAutoSelect();
  clearSession();
  dialog.close();
});
dialog.addEventListener("close", () => { view++; buttonHost.replaceChildren(); });
window.addEventListener("hashchange", () => { if (dialog.open) dialog.close(); });
window.addEventListener("pageshow", checkExpiry);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkExpiry(); });
