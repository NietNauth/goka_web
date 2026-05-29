import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X, Download } from 'lucide-react';

function ReloadPrompt() {
  const hookResult = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered successfully: ', r);
    },
    onRegisterError(error) {
      console.log('SW registration error: ', error);
    }
  });

  const offlineReadyState = hookResult?.offlineReady;
  const needRefreshState = hookResult?.needRefresh;
  const updateServiceWorker = hookResult?.updateServiceWorker;

  const [offlineReady, setOfflineReady] = Array.isArray(offlineReadyState) ? offlineReadyState : [false, () => {}];
  const [needRefresh, setNeedRefresh] = Array.isArray(needRefreshState) ? needRefreshState : [false, () => {}];

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  if (!offlineReady && !needRefresh) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] max-w-sm w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 animate-in slide-in-from-bottom duration-300">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400">
          {offlineReady ? (
            <Download className="w-5 h-5" />
          ) : (
            <RefreshCw className="w-5 h-5 animate-spin" style={{ animationDuration: '3s' }} />
          )}
        </div>
        
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-slate-950 dark:text-white">
            {offlineReady ? 'Ứng dụng đã sẵn sàng!' : 'Đã có bản cập nhật mới!'}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {offlineReady 
              ? 'Hệ thống đã lưu trữ ngoại tuyến. Bạn có thể truy cập GOKA ngay cả khi không có mạng.'
              : 'Chúng tôi vừa cập nhật một số tính năng mới để nâng cao trải nghiệm của bạn.'
            }
          </p>
          
          <div className="flex items-center gap-2 mt-3 justify-end">
            <button
              onClick={close}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              Để sau
            </button>
            {needRefresh && (
              <button
                onClick={() => updateServiceWorker(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-sm transition-all hover:shadow"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Cập nhật ngay
              </button>
            )}
          </div>
        </div>
        
        <button 
          onClick={close}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default ReloadPrompt;
