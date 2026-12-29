export class MonthlyConfigurationError extends Error {}

export function requireFeedbackSecret(value: string | undefined): string {
  if (!value || value.length < 32) {
    throw new MonthlyConfigurationError('MACCLIPY_FEEDBACK_SECRETを32文字以上で設定してください。');
  }
  return value;
}

export function googleAdminConfig(clientId: string | undefined, email: string | undefined) {
  const id = clientId?.trim();
  const account = email?.trim().toLowerCase();
  if (!id || !/^\d+-[a-z0-9-]+\.apps\.googleusercontent\.com$/.test(id)) {
    throw new MonthlyConfigurationError(
      'MACCLIPY_GOOGLE_CLIENT_IDにウェブ用のクライアントIDを設定してください。',
    );
  }
  if (!account || !/^[a-z0-9._+-]+@techguide\.jp$/.test(account)) {
    throw new MonthlyConfigurationError(
      'MACCLIPY_ADMIN_EMAILに管理者のメールアドレスを1件設定してください。',
    );
  }
  return { clientId: id, email: account };
}

export type GoogleAdminConfig = ReturnType<typeof googleAdminConfig>;

export function monthlyConfigurationMessage(error: unknown, detailed: boolean): string {
  const message = '管理画面の設定が完了していません。';
  return detailed && error instanceof MonthlyConfigurationError
    ? `${message} ${error.message}`
    : message;
}
