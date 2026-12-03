const CALLBACK_URL = "https://guruoshan.github.io/paiddue";
const heading = document.querySelector("#heading");
const intro = document.querySelector("#intro");
const status = document.querySelector("#status");
const openApp = document.querySelector("#open-app");

const code = new URLSearchParams(window.location.search).get("code") || "";
if (code && /^[A-Za-z0-9._~-]{8,2048}$/.test(code)) {
  const callback = new URL(CALLBACK_URL);
  callback.searchParams.set("code", code);
  heading.textContent = "Continue in Paid&Due";
  intro.textContent = "Your email link was verified. Open Paid&Due on the Android device that requested this email so it can securely exchange the one-time authorization code.";
  openApp.href = callback.toString();
  openApp.hidden = false;
  status.textContent = "The authorization code is not a browser session and cannot be exchanged on this page.";
} else {
  heading.textContent = "No active confirmation";
  intro.textContent = "This page does not contain an active confirmation. Return to Paid&Due and request a fresh email if you still need to verify your address or reset your password.";
  openApp.hidden = true;
}
