export const TURNSTILE_SERVER_REASONS = [
  'server_missing_secret',
  'server_invalid_secret',
  'server_missing_response',
  'server_invalid_response',
  'server_expired_or_duplicate',
  'server_bad_request',
  'server_internal',
  'server_network',
  'server_timeout',
  'server_http',
  'server_invalid_json',
  'server_unknown',
] as const;

export type TurnstileServerReason = (typeof TURNSTILE_SERVER_REASONS)[number];
export type TurnstileClientReason =
  | 'client_pending'
  | 'client_expired'
  | 'client_load'
  | 'client_sitekey'
  | 'client_domain'
  | 'client_timeout'
  | 'client_clock'
  | 'client_iframe'
  | 'client_challenge'
  | 'client_unknown';

export type TurnstileClientErrorSource =
  | 'initialization'
  | 'execution'
  | 'verification_timeout'
  | 'error_callback'
  | 'timeout_callback'
  | 'expired_callback'
  | 'reset'
  | 'remove';

export function normalizeTurnstileServerReason(reason: unknown): TurnstileServerReason {
  return TURNSTILE_SERVER_REASONS.find((allowed) => allowed === reason) ?? 'server_unknown';
}

export function recruitVerificationAdvice(reason: TurnstileClientReason | TurnstileServerReason) {
  switch (reason) {
    case 'client_timeout':
    case 'client_expired':
    case 'server_expired_or_duplicate':
      return '認証の有効時間が切れました。「確認して再送信」を押し、確認が終わるまでこの画面を開いたままお待ちください。';
    case 'client_clock':
      return '端末の日時とタイムゾーンが正しいか確認し、「確認して再送信」を押してください。';
    case 'client_load':
    case 'client_iframe':
      return '認証画面を読み込めませんでした。通信状況とブラウザのJavaScriptの設定を確認し、「確認して再送信」を押してください。';
    case 'client_challenge':
      return '自動操作と判定された可能性があります。AIなどに操作を任せている場合は、ここからご本人が操作し、「確認して再送信」を押してください。解決しない場合は、入力内容を控えてから普段のブラウザでお試しください。';
    case 'client_unknown':
      return '安定した通信環境で「確認して再送信」を押してください。アプリ内で開いている場合は、入力内容を控えてから普段のブラウザでお試しください。';
    default:
      return '認証サービスを利用できませんでした。しばらく待ってから「確認して再送信」を押してください。';
  }
}

export function classifyTurnstileClientError(code: unknown): TurnstileClientReason {
  if (typeof code !== 'string') return 'client_unknown';
  if (['110100', '110110', '400020', '400070'].includes(code)) return 'client_sitekey';
  if (['110200', '400021'].includes(code)) return 'client_domain';
  if (['110600', '110620'].includes(code)) return 'client_timeout';
  if (code === '200100') return 'client_clock';
  if (code === '200500') return 'client_iframe';
  if (/^(300|600)\d{3}$/.test(code)) return 'client_challenge';
  return 'client_unknown';
}

export function turnstileClientErrorParams(
  reason: TurnstileClientReason,
  source: TurnstileClientErrorSource,
  code?: unknown,
) {
  // 外部コールバックの詳細は保存せず、既知の数値コードだけを計測に渡す。
  const safeCode =
    typeof code === 'string' && classifyTurnstileClientError(code) !== 'client_unknown'
      ? code
      : undefined;
  return {
    // 登録済みのerror_kindだけでも発生箇所と時間切れの種類を判別できる。
    error_kind: `turnstile_${reason}_${source}${safeCode ? `_${safeCode}` : ''}`,
    turnstile_source: source,
    turnstile_error_code: safeCode,
  };
}
