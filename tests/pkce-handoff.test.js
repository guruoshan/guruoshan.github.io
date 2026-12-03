import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseConfirmationUrlFragment } from "../assets/paiddue-auth.js";

const SUPABASE = "https://ttvdpgxqvvtjnxxfkoui.supabase.co";
const CALLBACK = "https://guruoshan.github.io/paiddue";

function confirmationUrl(type = "recovery", overrides = {}) {
  const url = new URL(SUPABASE + "/auth/v1/verify");
  url.searchParams.set("token", "pkce_test_one_time_token");
  url.searchParams.set("type", type);
  url.searchParams.set("redirect_to", CALLBACK);
  for (const [key, value] of Object.entries(overrides)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

function fragment(url) {
  return "#" + new URLSearchParams({ confirmation_url: url }).toString();
}

test("accepts a valid PKCE recovery confirmation URL", () => {
  const parsed = parseConfirmationUrlFragment(fragment(confirmationUrl()));
  assert.equal(parsed.type, "recovery");
  assert.equal(parsed.confirmationUrl, confirmationUrl());
});

test("accepts a valid PKCE signup confirmation URL", () => {
  const parsed = parseConfirmationUrlFragment(fragment(confirmationUrl("email")));
  assert.equal(parsed.type, "email");
});

test("rejects a missing confirmation URL", () => {
  assert.equal(parseConfirmationUrlFragment("#token_hash=legacy&type=recovery"), null);
});

test("rejects a non-PKCE token URL", () => {
  assert.equal(parseConfirmationUrlFragment(fragment(confirmationUrl("recovery", { token: "legacy_token_hash" }))), null);
});

test("rejects a token-hash URL", () => {
  const url = new URL(SUPABASE + "/auth/v1/verify");
  url.searchParams.set("token_hash", "legacy_hash");
  url.searchParams.set("type", "recovery");
  assert.equal(parseConfirmationUrlFragment(fragment(url.toString())), null);
});

test("rejects an untrusted origin or endpoint", () => {
  assert.equal(
    parseConfirmationUrlFragment(fragment(confirmationUrl("recovery", { redirect_to: CALLBACK }).replace(SUPABASE, "https://attacker.example"))),
    null
  );
  assert.equal(
    parseConfirmationUrlFragment(fragment(confirmationUrl().replace("/auth/v1/verify", "/auth/v1/user"))),
    null
  );
});

test("rejects unsupported type and unexpected redirect", () => {
  assert.equal(
    parseConfirmationUrlFragment(fragment(confirmationUrl("magiclink"))),
    null
  );
  assert.equal(
    parseConfirmationUrlFragment(fragment(confirmationUrl("recovery", { redirect_to: "https://attacker.example/" }))),
    null
  );
});

test("continue page forwards the original URL only after an explicit click and makes no Auth request", async () => {
  const source = await readFile(new URL("../assets/paiddue-continue.js", import.meta.url), "utf8");
  assert.match(source, /button\.addEventListener\(["']click["']/);
  assert.match(source, /window\.location\.assign\(confirmation\.confirmationUrl\)/);
  assert.doesNotMatch(source, /fetch\s*\(/);
  assert.doesNotMatch(source, /verifyTokenHash/);
  assert.doesNotMatch(source, /token_hash/);
  assert.doesNotMatch(source, /access_token|refresh_token/);
});
