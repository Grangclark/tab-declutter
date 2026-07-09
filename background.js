// background.js

console.log("⏳ TabDeclutter: 拡張機能のバックグラウンド頭脳が起動しました！");

// 👑【今日の一撃】ブラウザの「アクティブなタブが切り替わった瞬間」をキャッチする
chrome.tabs.onActivated.addListener((activeInfo) => {
  // activeInfo には、新しくアクティブになった「タブのID」と「ウィンドウのID」が入っています
  console.log(`🎯 タブが切り替わりました！ 新しいアクティブタブID: ${activeInfo.tabId}`);
  
  // さらに、そのタブの詳しい情報（URLやタイトル）をピンポイントで取得してみる
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    if (chrome.runtime.lastError) return;
    
    console.log(`👀 現在見ているページ: [${tab.title}] (${tab.url})`);
  });
});