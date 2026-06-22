export type Milestone = {
  amount: number;
  title: string;
  body: string;
  extra?: string[];
};

export const MILESTONES: Milestone[] = [
  {
    amount: 1000,
    title: "¥1,000 到達",
    body: "数分でランチ1回分に近い金額です。\nこの作業は最初の数分から価値を生んでいますか？",
  },
  {
    amount: 3000,
    title: "¥3,000 到達",
    body: "叙々苑ランチや映画に近い金額です。\nこの作業の論点は前に進んでいますか？",
  },
  {
    amount: 5000,
    title: "¥5,000 到達",
    body: "叙々苑ミックスランチ1回分を超えた金額です。\nこの30分の成果は金額に見合っていますか？",
  },
  {
    amount: 10000,
    title: "¥10,000 到達",
    body: "ディズニー1デーパスポートや少し良い体験に近い金額です。\nこの作業は、1万円で買いたいアウトプットに向かっていますか？",
  },
  {
    amount: 30000,
    title: "¥30,000 到達",
    body: "AirPodsや新幹線移動、スパ体験に近い金額です。\nこの作業は、3万円で外注したい品質になっていますか？",
  },
  {
    amount: 50000,
    title: "¥50,000 到達",
    body: "東京ヘリ遊覧の低価格プランに近づく金額です。\nこの作業は、5万円で依頼したい成果物になっていますか？",
  },
  {
    amount: 60000,
    title: "¥60,000 到達",
    body: "東京ヘリ遊覧1フライト分に近い金額です。\n今日の折り返しを過ぎました。成果物は折り返し点に達していますか？",
  },
  {
    amount: 100000,
    title: "¥100,000 到達",
    body: "ディズニー約10人分、東京夜景ヘリ遊覧、温泉旅館、高級ホテルステイに近い金額です。\n\n今日の成果物は、10万円で買いたいものになっていますか？\n根拠・論理・反論耐性を確認してください。",
    extra: [
      "顧客がこの成果物を見て意思決定できるか",
      "上司のレビュー負荷を減らせているか",
      "ただ調べただけでなく、示唆があるか",
      "根拠と結論がつながっているか",
      "代替案や反論を潰せているか",
    ],
  },
  {
    amount: 125000,
    title: "¥125,000 — 本日の上限到達",
    body: "今日1日で、温泉旅館1泊2日、国内旅行2泊3日、高級ホテルステイ、東京夜景ヘリ遊覧を狙える金額になりました。\n\n今日の成果物は、この体験のどれかを諦めてでも買いたいものですか？",
    extra: [
      "今日の成果を一言で説明できるか",
      "顧客価値に接続できているか",
      "明日以降の進め方が明確か",
      "早めに相談・確認すべきことを放置していないか",
      "自分の単価に見合う速度と品質だったか",
    ],
  },
];

export function getMilestoneForAmount(amount: number): Milestone | null {
  return MILESTONES.find((m) => m.amount === amount) ?? null;
}

export function getReachedMilestone(
  prevAmount: number,
  nextAmount: number
): Milestone | null {
  for (const m of MILESTONES) {
    if (prevAmount < m.amount && nextAmount >= m.amount) return m;
  }
  return null;
}
