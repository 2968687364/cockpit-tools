import assert from "node:assert/strict";
import test from "node:test";

import {
  APIKEY_FUN_DIRECT_ENDPOINT,
  APIKEY_FUN_GLOBAL_ENDPOINT,
  APIKEY_FUN_PROVIDER_BASE_URL,
  APIKEY_FUN_REGISTER_URL,
  isApiKeyFunProviderBaseUrl,
  normalizeApiKeyFunOfficialUrl,
  normalizeApiKeyFunProviderBaseUrl,
} from "./apikeyFunLinks.ts";

test("AIFast Link constants point to www.aifast.link", () => {
  assert.equal(APIKEY_FUN_REGISTER_URL, "https://www.aifast.link/sign-up?aff=Yn4q");
  assert.equal(APIKEY_FUN_GLOBAL_ENDPOINT, "https://www.aifast.link");
  assert.equal(APIKEY_FUN_DIRECT_ENDPOINT, "https://www.aifast.link");
  assert.equal(APIKEY_FUN_PROVIDER_BASE_URL, "https://www.aifast.link/v1");
});

test("official URLs normalize aifast.link hosts to the affiliate signup link", () => {
  assert.equal(
    normalizeApiKeyFunOfficialUrl("https://aifast.link/"),
    APIKEY_FUN_REGISTER_URL,
  );
  assert.equal(
    normalizeApiKeyFunOfficialUrl("https://aifast.link/register?aff=other"),
    APIKEY_FUN_REGISTER_URL,
  );
  assert.equal(
    normalizeApiKeyFunOfficialUrl("https://www.aifast.link/sign-up"),
    APIKEY_FUN_REGISTER_URL,
  );
  assert.equal(
    normalizeApiKeyFunOfficialUrl("https://relay.example.com/register"),
    "https://relay.example.com/register",
  );
});

test("provider base URL detection accepts www.aifast.link and apex aifast.link", () => {
  assert.equal(isApiKeyFunProviderBaseUrl("https://www.aifast.link/v1"), true);
  assert.equal(isApiKeyFunProviderBaseUrl("https://aifast.link/v1/"), true);
  assert.equal(isApiKeyFunProviderBaseUrl("https://www.aifast.link/v2"), false);
});

test("provider base URL normalization canonicalizes apex aifast.link to www.aifast.link", () => {
  assert.equal(
    normalizeApiKeyFunProviderBaseUrl("https://aifast.link/v1/"),
    "https://www.aifast.link/v1",
  );
  assert.equal(
    normalizeApiKeyFunProviderBaseUrl("https://www.aifast.link/v1"),
    "https://www.aifast.link/v1",
  );
  assert.equal(
    normalizeApiKeyFunProviderBaseUrl("https://relay.example.com/v1"),
    "https://relay.example.com/v1",
  );
});
