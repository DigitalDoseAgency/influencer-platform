export const SERVER_HOST = import.meta.env.VITE_SERVER_HOST || "localhost";
export const SERVER_PORT = import.meta.env.VITE_SERVER_PORT || 3000;
export const BASE_URL = import.meta.env.PROD
  ? "https://influencer.madosemedia.com"
  : `http://${SERVER_HOST}:${SERVER_PORT}`;
export const API_PATHS = {
  AUTH: {
    REGISTRATION: `/api/v1/auth/register`,
    LOGIN: `/api/v1/auth/login`,
    LOGOUT: `/api/v1/auth/logout`,
    CHANGE_PASSWORD: `/api/v1/auth/change-password`,
    BRANDS: `/api/v1/auth/brands`,
  },
  CAMPAIGN: {
    ALL: `/api/v1/campaign`,
    ACTIVE: `/api/v1/campaign/active`,
    EXPLORE: `/api/v1/campaign/active`,
    CREATE: `/api/v1/campaign/create`,
    MY_CAMPAIGNS: `/api/v1/campaign/my-campaigns`,
    MY_APPLICATIONS: `/api/v1/campaign/my-applications`,
    BY_ID: (id) => `/api/v1/campaign/${id}`,
    APPLY: (id) => `/api/v1/campaign/${id}/apply`,
    BRAND_APPLICATIONS: `/api/v1/campaign/brand/applications`,
    UPDATE_APPLICATION_STATUS: (appId) =>
      `/api/v1/campaign/application/${appId}/status`,
    WITHDRAW_APPLICATION: (appId) =>
      `/api/v1/campaign/application/${appId}/status`,
  },
  COLLABORATION: {
    ALL: `/api/v1/collaborations`,
    MY_COLLABORATIONS: `/api/v1/collaborations/my-collaborations`,
    STATS: `/api/v1/collaborations/stats/overview`,
    BY_ID: (id) => `/api/v1/collaborations/${id}`,
    UPDATE_STATUS: (id) => `/api/v1/collaborations/${id}/status`,
    RELEASE_PAYMENT: (id) => `/api/v1/collaborations/${id}/release-payment`,
  },
  TASKS: {
    CREATE: `/api/v1/influencer-tasks`,
    ALL: `/api/v1/influencer-tasks`,
    MY_TASKS: `/api/v1/influencer-tasks/my-tasks`,
    BY_COLLABORATION: (collabId) =>
      `/api/v1/influencer-tasks/collaboration/${collabId}`,
    BY_CAMPAIGN: (campId) =>
      `/api/v1/influencer-tasks?campaignId=${campId}`,
    BY_ID: (id) => `/api/v1/influencer-tasks/${id}`,
    SUBMIT: (id) => `/api/v1/influencer-tasks/${id}/submit`,
    REVIEW: (id) => `/api/v1/influencer-tasks/${id}/review`,
  },
  INFLUENCER: {
    ALL: `/api/v1/influencer/all`,
    DISCOVER: `/api/v1/influencer/discover`,
    BY_ID: (id) => `/api/v1/influencer/${id}`,
    STATUS: `/api/v1/influencer/profile/status`,
    PROFILE: `/api/v1/influencer/profile`,
    UPLOAD_IMAGE: `/api/v1/influencer/upload-image`,
  },
  BRAND: {
    PROFILE: `/api/v1/brand/profile`,
    UPDATE: `/api/v1/brand/profile`,
    UPLOAD_IMAGE: `/api/v1/brand/upload-image`,
    BY_ID: (id) => `/api/v1/brand/${id}`,
  },
  INSTAGRAM: {
    AUTH_URL: `/api/v1/instagram/auth-url`,
    STATUS: `/api/v1/instagram/status`,
    DISCONNECT: `/api/v1/instagram/disconnect`,
    SYNC: `/api/v1/instagram/sync`,
  },
  YOUTUBE: {
    CONNECT: `/api/v1/youtube/connect`,
    PREVIEW: `/api/v1/youtube/preview`,
    STATUS: `/api/v1/youtube/status`,
    SYNC: `/api/v1/youtube/sync`,
    DISCONNECT: `/api/v1/youtube/disconnect`,
    CHANNEL: (userId) => `/api/v1/youtube/channel/${userId}`,
  },
};
