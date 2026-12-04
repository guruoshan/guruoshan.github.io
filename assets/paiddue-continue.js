import {
  clearUrlFragment,
  parseConfirmationUrlFragment,
} from "/assets/paiddue-auth.js";

const button = document.querySelector("#continue");
const heading = document.querySelector("#heading");
const intro = document.querySelector("#intro");
const status = document.querySelector("#status");
const confirmation = parseConfirmationUrlFragment(window.location.hash);

clearUrlFragment();

function showInvalidLink() {
  heading.textContent = "This link cannot be used";
  intro.textContent = "The link is missing information, has expired, or has already been used. Request a new email from Paid&Due and try again.";
  button.hidden = true;
  status.textContent = "No verification was attempted.";
  status.dataset.kind = "error";
}

if (!confirmation) {
  showInvalidLink();
} else {
  heading.textContent = confirmation.type === "recovery"
    ? "Reset your Paid&Due password"
    : "Verify your email address";
  intro.textContent = confirmation.type === "recovery"
    ? "Press Continue to securely verify this one-time link. Paid&Due will then open on your Android device so you can choose a new password."
    : "Press Verify email to securely confirm your email address and continue to Paid&Due.";
  button.textContent = confirmation.type === "recovery"
    ? "Continue to password reset"
    : "Verify email and continue";
  button.disabled = false;
}

button.addEventListener("click", () => {
  if (!confirmation || button.disabled) return;
  button.disabled = true;
  button.textContent = "Verifying…";
  status.textContent = "Redirecting securely to Supabase…";

  // GoTrue GET /verify validates the PKCE token and redirects with a one-time
  // authorization code. Android exchanges it using its locally stored verifier.
  window.location.assign(confirmation.confirmationUrl);
});
