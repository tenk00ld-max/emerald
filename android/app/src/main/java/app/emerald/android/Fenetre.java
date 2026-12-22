package app.emerald.android;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

/** Ton univers en plein écran. Les étoiles viennent du compte : rien d'autre n'est gardé sur le téléphone. */
public class Fenetre extends Activity {
    private static final String ACCUEIL = BuildConfig.SITE + "/galaxie/";
    private final Handler horloge = new Handler(Looper.getMainLooper());
    private WebView web;
    private TextView attente;
    private boolean rate;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        FrameLayout cadre = new FrameLayout(this);
        cadre.setBackgroundColor(Color.BLACK);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        attente = new TextView(this);
        attente.setText("Ton univers arrive…\nLe site met parfois une minute à se réveiller.");
        attente.setTextColor(0xFFA9BAB2);
        attente.setTextSize(16);
        attente.setGravity(Gravity.CENTER);
        attente.setBackgroundColor(Color.BLACK);
        attente.setPadding(64, 0, 64, 0);
        cadre.addView(web, new FrameLayout.LayoutParams(-1, -1));
        cadre.addView(attente, new FrameLayout.LayoutParams(-1, -1));
        setContentView(cadre);
        // Laisse la place à l'encoche, aux barres du téléphone et au clavier.
        cadre.setOnApplyWindowInsetsListener((v, i) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            }
            return v.onApplyWindowInsets(i);
        });

        WebSettings r = web.getSettings();
        r.setJavaScriptEnabled(true);
        r.setDomStorageEnabled(true);
        r.setAllowFileAccess(false);
        r.setAllowContentAccess(false);
        r.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        r.setUserAgentString(r.getUserAgentString() + " EmeraldApp/android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                Uri u = q.getUrl(), s = Uri.parse(BuildConfig.SITE);
                boolean chezNous = s.getScheme().equals(u.getScheme()) && s.getAuthority().equals(u.getAuthority());
                if (chezNous && !u.getPath().startsWith("/telecharger")) return false;
                if ("https".equals(u.getScheme()) || "http".equals(u.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (RuntimeException e) { /* aucun navigateur */ }
                }
                return true;
            }
            @Override
            public void onPageStarted(WebView v, String u, android.graphics.Bitmap i) { rate = false; }
            @Override
            public void onReceivedError(WebView v, WebResourceRequest q, WebResourceError e) { if (q.isForMainFrame()) reessaie(); }
            @Override
            public void onReceivedHttpError(WebView v, WebResourceRequest q, WebResourceResponse p) { if (q.isForMainFrame() && p.getStatusCode() >= 500) reessaie(); }
            @Override
            public void onPageFinished(WebView v, String u) { if (!rate) attente.setVisibility(View.GONE); }
            @Override
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { recreate(); return true; }
        });
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::retour);
        if (etat == null || web.restoreState(etat) == null) web.loadUrl(ACCUEIL);
    }

    private void reessaie() {
        rate = true;
        attente.setVisibility(View.VISIBLE);
        horloge.removeCallbacksAndMessages(null);
        horloge.postDelayed(() -> web.loadUrl(ACCUEIL), 4000);
    }

    /** Retour : referme d'abord ce qui est ouvert dans l'univers, puis remonte d'un niveau, puis quitte. */
    private void retour() {
        web.evaluateJavascript("window.retour?window.retour():false", v -> {
            if ("true".equals(v)) return;
            if (web.canGoBack()) web.goBack(); else moveTaskToBack(true);
        });
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() { retour(); }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }

    @Override
    protected void onPause() { web.onPause(); CookieManager.getInstance().flush(); super.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onDestroy() { horloge.removeCallbacksAndMessages(null); web.destroy(); super.onDestroy(); }
}
