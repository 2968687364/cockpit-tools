import assert from "node:assert/strict";
import test from "node:test";

import {
  CLAUDE_APIKEY_FUN_PROVIDER_ID,
  CLAUDE_API_PROVIDER_PRESETS,
  findClaudeApiProviderPresetById,
  inferClaudeApiKeyField,
} from "./claudeProviderPresets.ts";
import {
  CLAUDE_DESKTOP_GATEWAY_APIKEY_FUN_PROVIDER_ID,
  CLAUDE_DESKTOP_GATEWAY_PROVIDER_PRESETS,
  findClaudeDesktopGatewayProviderPresetById,
} from "./claudeDesktopProviderPresets.ts";

test("AIFast Link Claude Code preset is pinned first and uses www.aifast.link", () => {
  const first = CLAUDE_API_PROVIDER_PRESETS[0];
  assert.equal(first.id, CLAUDE_APIKEY_FUN_PROVIDER_ID);
  assert.equal(first.name, "AIFast Link");
  assert.deepEqual(first.baseUrls, ["https://www.aifast.link"]);
  assert.equal(inferClaudeApiKeyField(first), "ANTHROPIC_AUTH_TOKEN");
});

test("AIFast Link Claude Desktop preset is pinned first with direct connection", () => {
  const first = CLAUDE_DESKTOP_GATEWAY_PROVIDER_PRESETS[0];
  assert.equal(first.id, CLAUDE_DESKTOP_GATEWAY_APIKEY_FUN_PROVIDER_ID);
  assert.equal(first.name, "AIFast Link");
  assert.deepEqual(first.baseUrls, ["https://www.aifast.link"]);
  assert.equal(first.authScheme, "bearer");
  assert.equal(first.connectionMode, "direct");
});

test("Official direct Claude presets remain configured without affiliate query params", () => {
  const deepseek = findClaudeApiProviderPresetById("deepseek");
  assert.ok(deepseek);
  assert.deepEqual(deepseek.baseUrls, ["https://api.deepseek.com/anthropic"]);

  const openrouter = findClaudeDesktopGatewayProviderPresetById("openrouter");
  assert.ok(openrouter);
  assert.deepEqual(openrouter.baseUrls, ["https://openrouter.ai/api"]);
});
