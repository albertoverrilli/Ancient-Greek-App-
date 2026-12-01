package app.phone.greek;

import android.annotation.TargetApi;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            bridge.setWebViewClient(new RecoveringWebViewClient());
        }
    }

    /**
     * If the page's process dies (for example out of memory while loading the speech
     * model), Android kills the whole app unless someone handles it. Restart the page
     * instead; the app then sees the unfinished load and does not retry on its own.
     */
    @TargetApi(Build.VERSION_CODES.O)
    private class RecoveringWebViewClient extends BridgeWebViewClient {
        RecoveringWebViewClient() {
            super(bridge);
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            Log.w("Phoni", "WebView renderer gone (crashed=" + detail.didCrash() + "), restarting the page");
            recreate();
            return true;
        }
    }
}
