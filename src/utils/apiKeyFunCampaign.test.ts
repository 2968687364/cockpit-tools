import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import type { AnnouncementState } from '../types/announcement';
import {
  APIKEY_FUN_CAMPAIGN,
  filterApiKeyFunCampaignAnnouncement,
  getApiKeyFunCampaignRefreshDelay,
  isApiKeyFunCampaignActive,
} from './apiKeyFunCampaign.ts';
import { APIKEY_FUN_REGISTER_URL, normalizeApiKeyFunOfficialUrl } from './apikeyFunLinks.ts';

test('campaign promotion is disabled across all timestamps and uses bounded polling interval', () => {
  for (const time of [
    '2026-01-01T00:00:00+08:00',
    '2026-11-01T00:00:00+08:00',
    '2027-01-01T00:00:00+08:00',
  ]) {
    const parsed = Date.parse(time);
    assert.equal(isApiKeyFunCampaignActive(parsed), false);
    assert.equal(getApiKeyFunCampaignRefreshDelay(parsed), 60_000);
  }
});

test('filter strips matching campaign announcement and unread badge without mutating other notices', () => {
  const notice = (id: string) => ({ id, type: 'info', title: id, summary: '', content: '', priority: 1, targetVersions: '*', popup: false, createdAt: APIKEY_FUN_CAMPAIGN.startsAt });
  const campaign = notice(APIKEY_FUN_CAMPAIGN.id);
  const other = notice('other');
  const state: AnnouncementState = { announcements: [campaign, other], unreadIds: [campaign.id, other.id], popupAnnouncement: campaign };
  assert.equal(filterApiKeyFunCampaignAnnouncement(state, true), state);
  assert.deepEqual(filterApiKeyFunCampaignAnnouncement(state, false), { announcements: [other], unreadIds: [other.id], popupAnnouncement: null });
  assert.equal(state.announcements.length, 2);
  assert.equal(filterApiKeyFunCampaignAnnouncement({ ...state, popupAnnouncement: other }, false).popupAnnouncement, other);
});

test('bundled announcements.json defines AIFast Link sponsor and card shop ad', () => {
  const feed = JSON.parse(readFileSync(new URL('../../announcements.json', import.meta.url), 'utf8'));
  assert.equal(feed.sponsorModule?.sponsors?.[0]?.id, 'aifast-link');
  assert.equal(feed.sponsorModule?.sponsors?.[0]?.integration?.type, 'new_api');
  assert.equal(feed.sponsorModule?.sponsors?.[0]?.integration?.baseUrl, 'https://www.aifast.link/v1');
  assert.equal(feed.topRightAds?.[0]?.ctaUrl, 'https://wzyp.cn/shop/Z_z-ISGG');
  assert.equal(normalizeApiKeyFunOfficialUrl(APIKEY_FUN_CAMPAIGN.url), APIKEY_FUN_REGISTER_URL);
});
