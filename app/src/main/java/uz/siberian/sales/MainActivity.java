package uz.siberian.sales;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final int SAVE = 1;
    private static final int RESTORE = 2;
    private static final String INDEX = "file:///android_asset/index.html";
    private WebView web;
    private byte[] pending;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(6, 21, 35));
        getWindow().setNavigationBarColor(Color.rgb(6, 21, 35));
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(6, 21, 35));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setBlockNetworkLoads(true);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !INDEX.equals(request.getUrl().toString());
            }
        });
        web.addJavascriptInterface(new Files(), "AndroidFiles");
        setContentView(web);
        web.loadUrl(INDEX);
    }

    private final class Files {
        @JavascriptInterface public void save(String name, String mime, String encoded) {
            runOnUiThread(() -> {
                if (pending != null) return;
                try {
                    pending = Base64.decode(encoded, Base64.DEFAULT);
                    Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType(mime)
                        .putExtra(Intent.EXTRA_TITLE, name);
                    startActivityForResult(picker, SAVE);
                } catch (RuntimeException error) {
                    pending = null;
                    toast("Не удалось открыть выбор папки.");
                }
            });
        }

        @JavascriptInterface public void restore() {
            runOnUiThread(() -> {
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .setType("*/*").addCategory(Intent.CATEGORY_OPENABLE), RESTORE);
                } catch (RuntimeException error) {
                    toast("Не удалось открыть выбор файла.");
                }
            });
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent intent) {
        super.onActivityResult(request, result, intent);
        Uri uri = result == RESULT_OK && intent != null ? intent.getData() : null;
        if (request == SAVE) {
            byte[] bytes = pending;
            pending = null;
            if (uri == null) return;
            if (bytes == null) {
                toast("Повторите выгрузку файла.");
                return;
            }
            try (OutputStream output = getContentResolver().openOutputStream(uri, "wt")) {
                if (output == null) throw new java.io.IOException();
                output.write(bytes);
                toast("Файл сохранён.");
            } catch (Exception error) {
                toast("Не удалось сохранить файл.");
            }
        }
        if (request == RESTORE && uri != null) {
            try (InputStream input = getContentResolver().openInputStream(uri);
                 ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                if (input == null) throw new java.io.IOException();
                byte[] buffer = new byte[8192];
                int length;
                while ((length = input.read(buffer)) != -1) {
                    if (output.size() + length > 25 * 1024 * 1024) throw new java.io.IOException();
                    output.write(buffer, 0, length);
                }
                web.evaluateJavascript("restoreBackup(" + JSONObject.quote(output.toString(
                    StandardCharsets.UTF_8.name())).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029") + ")", null);
            } catch (Exception error) {
                toast("Не удалось прочитать резервную копию.");
            }
        }
    }

    private void toast(String message) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }
}
