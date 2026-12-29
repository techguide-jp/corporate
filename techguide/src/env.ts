import { defineEnvVars } from '@sveltejs/kit/env';

const optional = { schema: (value: string | undefined) => value };
const staticSetting = { static: true, schema: (value: string | undefined) => value ?? '' };
const publicSetting = { ...staticSetting, public: true };

export const variables = defineEnvVars({
  AMPLIFY_APP_ID: optional,
  AMPLIFY_AWS_REGION: optional,
  AMPLIFY_SECRET_PATH_PREFIX: optional,
  AWS_APP_ID: optional,
  AWS_DEFAULT_REGION: optional,
  AWS_REGION: optional,
  CONTACT_DEV_MOCK_SUBMISSION: optional,
  CONTACT_TO_EMAIL: staticSetting,
  EMAIL_VERIFIER_API_KEY: optional,
  MACCLIPY_ADMIN_EMAIL: optional,
  MACCLIPY_GOOGLE_CLIENT_ID: optional,
  MACCLIPY_FEEDBACK_SECRET: optional,
  MACCLIPY_GA_API_SECRET: optional,
  MACCLIPY_MONTHLY_BUCKET: optional,
  MACCLIPY_MONTHLY_LOCAL_DIR: optional,
  MACCLIPY_SURVEY_SLACK_WEBHOOK_URL: optional,
  PARTNER_INTAKE_BRIDGE_SECRET: optional,
  RESEND_API_KEY: optional,
  RESEND_FROM_EMAIL: staticSetting,
  RESEND_FROM_NAME: staticSetting,
  TURNSTILE_SECRET_KEY: optional,
  PUBLIC_GA_MEASUREMENT_ID: publicSetting,
  PUBLIC_TURNSTILE_SITE_KEY: publicSetting,
});
