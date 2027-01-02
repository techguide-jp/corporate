// 識別子は既存のGA4集計と揃える。外部リンクに問い合わせの入力内容は載せない。
export const lpBoostPaths = {
  profile_showcase: '/',
  services_visual: '/',
  services_related: '/',
  instagram_choice: '/',
  home_development: '/',
  products: '/',
  contact_estimate: '/pricing-calculator',
  work_aromine: '/works/aromine',
  work_shinagawa: '/works/shusei-shinagawa',
} as const;

export function lpBoostHref(placement: keyof typeof lpBoostPaths) {
  return `https://lpboost.techguide.jp${lpBoostPaths[placement]}?utm_source=techguide&utm_medium=referral&utm_campaign=lpboost_referral&utm_content=${placement}`;
}
