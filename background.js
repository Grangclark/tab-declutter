// background.js (完全版・最終形態)

console.log("⏳ TabDeclutter: 拡張機能のバックグラウンド頭脳が起動しました！");

// テスト用の爆速タイマー設定（本番時は自由に秒数を伸ばせます）
const CLOSE_TIMEOUT = 30 * 1000;  // 30秒放置で対象
const CHECK_INTERVAL = 10 * 1000; // 10秒ごとに巡回

// 👑【今日の一撃】絶対に自動で閉じたくないサイトの「URLキーワード」を指定（ホワイトリスト）
// 👑【修正版】URLキーワード指定から "chrome://" を外し、一般タブを巻き込めるようにします
const WHITE_LIST = [
  "youtube.com",
  "github.com"
];

// 1. タブが切り替わったときに放置開始時間をメモ帳に記録（3日目の処理）
chrome.tabs.onActivated.addListener((activeInfo) => {
  chrome.tabs.query({ currentWindow: true }, (tabs) => {
    const now = Date.now();
    tabs.forEach((tab) => {
      const storageKey = `tab_${tab.id}`;
      if (tab.id !== activeInfo.tabId) {
        chrome.storage.local.set({ [storageKey]: now });
      } else {
        chrome.storage.local.remove(storageKey);
      }
    });
  });
});

// 2. 定期お掃除タイマー（4日目の処理 ＋ ホワイトリストの優しさを融合）
setInterval(() => {
  const now = Date.now();
  console.log("🔍 TabDeclutter: 定期巡回中... 放置されたタブがないかチェックしています。");

  chrome.storage.local.get(null, (allData) => {
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((tab) => {
        const storageKey = `tab_${tab.id}`;
        const lastActiveTime = allData[storageKey];

        // メモ帳に記録があり、かつ30秒以上経過している場合
        if (lastActiveTime && (now - lastActiveTime > CLOSE_TIMEOUT)) {
          
          // 👑【今日の一撃】このタブのURLがホワイトリストに含まれているかチェック
          const isProtected = WHITE_LIST.some(urlKeyword => tab.url.includes(urlKeyword));

          if (isProtected) {
            // ホワイトリストに入っている場合は、放置されていても閉じずにスルーする！
            console.log(`🛡️ 防衛成功: [${tab.title}] は保護対象サイトのため、断捨離をスキップしました。`);
            return;
          }

          // ホワイトリストに入っていない一般の放置タブだけを自動で閉じる
          chrome.tabs.remove(tab.id, () => {
            chrome.storage.local.remove(storageKey);
            console.log(`♻️ 断捨離成功: 30秒以上放置されたため、タブ [${tab.title}] を自動で閉じました！`);
          });

        }
      });
    });
  });
}, CHECK_INTERVAL);