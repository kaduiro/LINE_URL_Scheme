/**
 * LINE カスタム URL スキーム検証システム
 * JavaScript 機能実装
 */

// DOMContentLoaded イベントリスナー
document.addEventListener('DOMContentLoaded', function() {
    console.log('LINE カスタム URL スキーム検証システム: スクリプト読み込み完了');
    
    // 初期化処理
    initializeApp();
});

/**
 * アプリケーションの初期化
 */
function initializeApp() {
    console.log('アプリケーションを初期化しています...');
    
    // 各機能を初期化
    checkEnvironment();
    initializeLinkTracking();
    initializeFallbackHandling();
}

/**
 * リンククリック時のトラッキング機能を初期化
 */
function initializeLinkTracking() {
    // 全ての .line-link クラスを持つ要素を取得
    const lineLinks = document.querySelectorAll('.line-link');
    
    console.log(`LINE リンクを ${lineLinks.length} 個検出しました`);
    
    // 各リンクにクリックイベントリスナーを追加
    lineLinks.forEach(function(link) {
        link.addEventListener('click', function(event) {
            const schemeType = link.getAttribute('data-scheme-type') || 'unknown';
            const url = link.getAttribute('href') || '';
            
            // クリック情報をログに出力
            console.log('LINE URL スキームリンクがクリックされました:', {
                schemeType: schemeType,
                url: url,
                timestamp: new Date().toISOString()
            });
            
            // クリックされた URL スキームの種類を記録
            trackLinkClick(schemeType, url);
        });
    });
}

/**
 * リンククリックを記録
 * @param {string} schemeType - URL スキームの種類
 * @param {string} url - クリックされた URL
 */
function trackLinkClick(schemeType, url) {
    // コンソールに記録（将来的にはサーバーに送信することも可能）
    console.log('トラッキング:', {
        type: schemeType,
        url: url,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
    });
    
    // ローカルストレージに記録（オプション）
    try {
        const clickHistory = JSON.parse(localStorage.getItem('lineLinkClicks') || '[]');
        clickHistory.push({
            schemeType: schemeType,
            url: url,
            timestamp: new Date().toISOString()
        });
        // 最新100件のみ保持
        if (clickHistory.length > 100) {
            clickHistory.shift();
        }
        localStorage.setItem('lineLinkClicks', JSON.stringify(clickHistory));
    } catch (e) {
        console.warn('ローカルストレージへの記録に失敗しました:', e);
    }
}

/**
 * フォールバック処理を初期化
 */
function initializeFallbackHandling() {
    const lineLinks = document.querySelectorAll('.line-link');
    const FALLBACK_TIMEOUT = 3000; // 3秒
    
    lineLinks.forEach(function(link) {
        let fallbackTimer = null;
        let pageBlurred = false;
        
        link.addEventListener('click', function(event) {
            // タイマーをリセット
            if (fallbackTimer) {
                clearTimeout(fallbackTimer);
            }
            pageBlurred = false;
            
            // ページ離脱（blur）を検知
            const handleBlur = function() {
                pageBlurred = true;
                if (fallbackTimer) {
                    clearTimeout(fallbackTimer);
                    fallbackTimer = null;
                }
                window.removeEventListener('blur', handleBlur);
            };
            
            window.addEventListener('blur', handleBlur);
            
            // 一定時間後にフォールバック処理を実行
            fallbackTimer = setTimeout(function() {
                window.removeEventListener('blur', handleBlur);
                
                // ページがまだアクティブな場合（LINE アプリが起動しなかった可能性）
                if (!pageBlurred && document.hasFocus()) {
                    console.warn('LINE アプリが起動しなかった可能性があります');
                    showFallbackAlert(link);
                }
                
                fallbackTimer = null;
            }, FALLBACK_TIMEOUT);
        });
    });
}

/**
 * フォールバックアラートを表示
 * @param {HTMLElement} link - クリックされたリンク要素
 */
function showFallbackAlert(link) {
    // 既存のアラートを削除
    const existingAlert = document.getElementById('fallback-alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    // 新しいアラートを作成
    const alert = document.createElement('div');
    alert.id = 'fallback-alert';
    alert.className = 'alert alert-warning';
    alert.innerHTML = `
        <div class="alert__icon"></div>
        <div class="alert__content">
            <div class="alert__title">LINE アプリが起動しませんでした</div>
            <p class="alert__message">
                LINE アプリが起動しない場合は、以下の点を確認してください：
            </p>
            <ul style="list-style-type: disc; padding-left: 1.5rem; margin-top: 0.5rem;">
                <li>PC 版 LINE アプリがインストールされているか確認してください</li>
                <li>ブラウザの確認ダイアログで「開く」を選択したか確認してください</li>
                <li>ブラウザの設定で外部アプリケーションの起動が許可されているか確認してください</li>
            </ul>
            <p class="alert__message" style="margin-top: 0.5rem;">
                <a href="https://line.me/ja/download" target="_blank" rel="noopener noreferrer">LINE アプリをダウンロード</a>
            </p>
        </div>
    `;
    
    // アラートをページの上部に挿入
    const mainContent = document.querySelector('.main-content .container');
    if (mainContent) {
        mainContent.insertBefore(alert, mainContent.firstChild);
        
        // 5秒後に自動的に削除
        setTimeout(function() {
            if (alert.parentNode) {
                alert.style.transition = 'opacity 0.3s ease-out';
                alert.style.opacity = '0';
                setTimeout(function() {
                    if (alert.parentNode) {
                        alert.remove();
                    }
                }, 300);
            }
        }, 5000);
    }
}

/**
 * 動作環境をチェック
 */
function checkEnvironment() {
    const osInfo = detectOS();
    const browserInfo = detectBrowser();
    
    console.log('動作環境情報:', {
        os: osInfo,
        browser: browserInfo,
        userAgent: navigator.userAgent
    });
    
    // サポート対象の OS かチェック
    const supportedOS = ['Windows', 'Mac'];
    if (!supportedOS.includes(osInfo.name)) {
        showEnvironmentWarning(osInfo, browserInfo);
    } else {
        // サポート対象の場合でも、環境情報を表示（オプション）
        displayEnvironmentInfo(osInfo, browserInfo);
    }
}

/**
 * OS を検出
 * @returns {Object} OS情報
 */
function detectOS() {
    const userAgent = navigator.userAgent;
    let osName = 'Unknown';
    let osVersion = 'Unknown';
    
    if (userAgent.indexOf('Win') !== -1) {
        osName = 'Windows';
        // Windows バージョンの検出（簡易版）
        if (userAgent.indexOf('Windows NT 10.0') !== -1) {
            osVersion = '10/11';
        } else if (userAgent.indexOf('Windows NT 6.3') !== -1) {
            osVersion = '8.1';
        } else if (userAgent.indexOf('Windows NT 6.2') !== -1) {
            osVersion = '8';
        } else if (userAgent.indexOf('Windows NT 6.1') !== -1) {
            osVersion = '7';
        }
    } else if (userAgent.indexOf('Mac') !== -1) {
        osName = 'Mac';
        // macOS バージョンの検出（簡易版）
        const match = userAgent.match(/Mac OS X (\d+)[._](\d+)/);
        if (match) {
            osVersion = `${match[1]}.${match[2]}`;
        }
    } else if (userAgent.indexOf('Linux') !== -1) {
        osName = 'Linux';
    } else if (userAgent.indexOf('Android') !== -1) {
        osName = 'Android';
    } else if (userAgent.indexOf('iOS') !== -1 || userAgent.indexOf('iPhone') !== -1 || userAgent.indexOf('iPad') !== -1) {
        osName = 'iOS';
    }
    
    return {
        name: osName,
        version: osVersion
    };
}

/**
 * ブラウザを検出
 * @returns {Object} ブラウザ情報
 */
function detectBrowser() {
    const userAgent = navigator.userAgent;
    let browserName = 'Unknown';
    let browserVersion = 'Unknown';
    
    if (userAgent.indexOf('Chrome') !== -1 && userAgent.indexOf('Edg') === -1) {
        browserName = 'Chrome';
        const match = userAgent.match(/Chrome\/(\d+)/);
        if (match) {
            browserVersion = match[1];
        }
    } else if (userAgent.indexOf('Firefox') !== -1) {
        browserName = 'Firefox';
        const match = userAgent.match(/Firefox\/(\d+)/);
        if (match) {
            browserVersion = match[1];
        }
    } else if (userAgent.indexOf('Edg') !== -1) {
        browserName = 'Edge';
        const match = userAgent.match(/Edg\/(\d+)/);
        if (match) {
            browserVersion = match[1];
        }
    } else if (userAgent.indexOf('Safari') !== -1 && userAgent.indexOf('Chrome') === -1) {
        browserName = 'Safari';
        const match = userAgent.match(/Version\/(\d+)/);
        if (match) {
            browserVersion = match[1];
        }
    }
    
    return {
        name: browserName,
        version: browserVersion
    };
}

/**
 * 環境警告を表示（サポート外の OS の場合）
 * @param {Object} osInfo - OS情報
 * @param {Object} browserInfo - ブラウザ情報
 */
function showEnvironmentWarning(osInfo, browserInfo) {
    const mainContent = document.querySelector('.main-content .container');
    if (!mainContent) return;
    
    const alert = document.createElement('div');
    alert.className = 'alert alert-warning';
    alert.innerHTML = `
        <div class="alert__icon"></div>
        <div class="alert__content">
            <div class="alert__title">動作環境について</div>
            <p class="alert__message">
                現在の OS: <strong>${osInfo.name} ${osInfo.version}</strong><br>
                このシステムは <strong>Windows</strong> および <strong>Mac</strong> を主な対象としています。
            </p>
            <p class="alert__message">
                ${osInfo.name} 環境では、PC 版 LINE アプリが利用できない可能性があります。
                動作確認は Windows または Mac 環境で行うことを推奨します。
            </p>
        </div>
    `;
    
    mainContent.insertBefore(alert, mainContent.firstChild);
}

/**
 * 環境情報を表示（サポート対象の OS の場合）
 * @param {Object} osInfo - OS情報
 * @param {Object} browserInfo - ブラウザ情報
 */
function displayEnvironmentInfo(osInfo, browserInfo) {
    // コンソールに環境情報を出力（必要に応じて画面にも表示可能）
    console.log('動作環境:', {
        os: `${osInfo.name} ${osInfo.version}`,
        browser: `${browserInfo.name} ${browserInfo.version}`
    });
    
    // オプション: ページ上部に環境情報を表示（開発モードなど）
    // 通常は非表示にしておく
    const showEnvInfo = false; // 必要に応じて true に変更
    
    if (showEnvInfo) {
        const mainContent = document.querySelector('.main-content .container');
        if (!mainContent) return;
        
        const info = document.createElement('div');
        info.className = 'alert alert-info';
        info.style.marginBottom = '1rem';
        info.innerHTML = `
            <div class="alert__icon"></div>
            <div class="alert__content">
                <div class="alert__title">動作環境情報</div>
                <p class="alert__message">
                    OS: <strong>${osInfo.name} ${osInfo.version}</strong> | 
                    ブラウザ: <strong>${browserInfo.name} ${browserInfo.version}</strong>
                </p>
            </div>
        `;
        
        mainContent.insertBefore(info, mainContent.firstChild);
    }
}

