// background.js

console.log("⏳ TabDeclutter: 拡張機能のバックグラウンド頭脳が起動しました！");

// 👑【今日の一撃】タブが切り替わったときに「離れたタブの放置開始時間」をメモ帳に記録する
chrome.tabs.onActivated.addListener((activeInfo) => {
  
  // 1. 現在ブラウザで開いているすべてのタブを取得して、「直前まで見ていたタブ」を特定する
  chrome.tabs.query({ currentWindow: true }, (tabs) => {
    const now = Date.now(); // 現在の時刻（ミリ秒）を取得

    tabs.forEach((tab) => {
      // 現在アクティブになったタブ「以外」のすべてのタブ（＝裏に回ったタブ）に対して、
      // 放置が始まった時間（タイムスタンプ）を裏のメモ帳に記録する
      if (tab.id !== activeInfo.tabId) {
        
        // メモ帳（storage）に「キー名: tab_タブID」の形で保存
        const storageKey = `tab_${tab.id}`;
        
        chrome.storage.local.set({ [storageKey]: now }, () => {
          console.log(`📝 記録完了: タブ [${tab.title}] が裏に回りました。放置開始時間: ${new Date(now).toLocaleTimeString()}`);
        });

      } else {
        // 逆に、いま新しく選ばれて表に出てきたタブは、放置状態が解除されたのでメモ帳から削除する
        const storageKey = `tab_${tab.id}`;
        chrome.storage.local.remove(storageKey);
      }
    });
  });
});