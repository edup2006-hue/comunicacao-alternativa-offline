package br.com.comunicacaoalternativa.offline;

import android.app.ActivityManager;
import android.content.Context;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.webkit.JavascriptInterface;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final String TAG = "MainActivityPinning";

    public class ScreenPinningBridge {
        @JavascriptInterface
        public boolean isPinned() {
            ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                return am.getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE;
            }
            return am.isInLockTaskMode();
        }

        @JavascriptInterface
        public void pinScreen() {
            runOnUiThread(() -> {
                try {
                    startLockTask();
                } catch (Exception e) {
                    Log.e(TAG, "Error starting lock task", e);
                }
            });
        }

        @JavascriptInterface
        public void unpinScreen() {
            runOnUiThread(() -> {
                try {
                    stopLockTask();
                } catch (Exception e) {
                    Log.e(TAG, "Error stopping lock task", e);
                }
            });
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().addJavascriptInterface(new ScreenPinningBridge(), "AndroidScreenPinning");
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        // Automatically pin screen whenever app is opened, minimized and reopened
        try {
            startLockTask();
        } catch (Exception e) {
            Log.e(TAG, "Error auto-pinning screen on resume", e);
        }
    }
}
