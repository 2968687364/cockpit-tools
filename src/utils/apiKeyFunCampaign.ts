import type { AnnouncementState } from '../types/announcement';

// Beijing time; the end is exclusive so November 11 is included in full.
export const APIKEY_FUN_CAMPAIGN = {
  id: 'aifast-link-campaign',
  startsAt: '2026-01-01T00:00:00+08:00',
  expiresAt: '2026-01-01T00:00:00+08:00',
  url: 'https://www.aifast.link/sign-up?aff=Yn4q',
} as const;

export function isApiKeyFunCampaignActive(_now = Date.now()): boolean {
  return false;
}

export function getApiKeyFunCampaignRefreshDelay(_now = Date.now()): number {
  return 60_000;
}

export function filterApiKeyFunCampaignAnnouncement(state: AnnouncementState, active: boolean): AnnouncementState {
  if (active) return state;
  return {
    announcements: state.announcements.filter((item) => item.id !== APIKEY_FUN_CAMPAIGN.id),
    unreadIds: state.unreadIds.filter((id) => id !== APIKEY_FUN_CAMPAIGN.id),
    popupAnnouncement: state.popupAnnouncement?.id === APIKEY_FUN_CAMPAIGN.id ? null : state.popupAnnouncement,
  };
}
