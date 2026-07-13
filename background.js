// background.js

console.log("⏳ TabDeclutter: 拡張機能のバックグラウンド頭脳が起動しました！");

// ★テスト用の爆速タイマー設定（本番は10分など自由に調整できます）
const CLOSE_TIMEOUT = 30 * 1000; // 30秒（ミリ秒換算）
const CHECK_INTERVAL = 10 * 1000; // 10秒ごとに巡回（ミリ秒換算）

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

// 👑【今日の一撃】10秒ごとにブラウザの全タブを見回る、定期お掃除タイマー
setInterval(() => {
  const now = Date.now();
  console.log("🔍 TabDeclutter: 定期巡回中... 放置されたタブがないかチェックしています。");

  // メモ帳（storage）のデータをすべて読み出す
  chrome.storage.local.get(null, (allData) => {
    // 開いている全タブを取得
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((tab) => {
        const storageKey = `tab_${tab.id}`;
        const lastActiveTime = allData[storageKey];

        // メモ帳に記録（裏に回った時間）があり、かつその時から30秒以上が経過している場合
        if (lastActiveTime && (now - lastActiveTime > CLOSE_TIMEOUT)) {
          
          // 🔥【運命の1行】条件を満たした放置タブを自動で閉じる！
          chrome.tabs.remove(tab.id, () => {
            // 閉じたらメモ帳からもデータを消してスッキリさせる
            chrome.storage.local.remove(storageKey);
            console.log(`♻️ 断捨離成功: 30秒以上放置されたため、タブ [${tab.title}] を自動で閉じました！`);
          });

        }
      });
    });
  });
}, CHECK_INTERVAL);