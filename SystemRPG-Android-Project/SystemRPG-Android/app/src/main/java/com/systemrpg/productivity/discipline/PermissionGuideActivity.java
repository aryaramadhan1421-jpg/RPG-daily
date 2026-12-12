package com.systemrpg.productivity.discipline;
import com.systemrpg.productivity.MainActivity;

import android.app.Activity;
import android.app.PictureInPictureParams;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.Rational;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.lang.ref.WeakReference;

/** Optional, user-initiated setup helper. Never overlays or clicks system settings itself. */
public final class PermissionGuideActivity extends Activity {
    private static WeakReference<PermissionGuideActivity> current = new WeakReference<>(null);
    /** Host is back in front: the setup session is over. Called on the UI thread. */
    public static void closeForHost() {
        PermissionGuideActivity guide = current.get();
        if (guide != null && !guide.isFinishing()) guide.finish();
    }
    private static final long MAX_CHECK_MS = 5 * 60 * 1000L;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean usage, opened, entering, visible, attemptedReturn;
    private long deadline;
    private TextView title, status, hint;
    private Button openButton, returnButton;
    private LinearLayout root;
    private int foreground, muted, accent, good, warning;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        String target = getIntent().getStringExtra("permission");
        if (!"usage".equals(target) && !"overlay".equals(target)) { finish(); return; }
        current = new WeakReference<>(this);
        usage = "usage".equals(target);
        opened = state != null && state.getBoolean("opened");
        deadline = state == null ? SystemClock.elapsedRealtime() + MAX_CHECK_MS : state.getLong("deadline");
        boolean light = "light".equals(DisciplineStore.prefs(this).getString("theme", "dark"));
        foreground = Ui.color(this,"ink",Color.parseColor(light ? "#16253A" : "#EAF2FF"));
        muted = Ui.color(this,"muted",Color.parseColor(light ? "#475569" : "#ACBFDA"));
        accent = Ui.color(this,"accent",Color.parseColor(light ? "#315B8C" : "#97BFF7"));
        good = Ui.color(this,"good",Color.parseColor(light ? "#166534" : "#79D6AC"));
        warning = Ui.color(this,"gold",Color.parseColor(light ? "#854D0E" : "#E4BD79"));
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Ui.color(this,"bg",Color.parseColor(light ? "#EDF2F8" : "#0E1628")));
        title = text(foreground); title.setTypeface(Ui.typeface(this,true,true)); status = text(warning); hint = text(muted);
        openButton = Ui.button(this,"",Ui.color(this,"primary",accent),Ui.color(this,"on-solid",foreground)); returnButton = Ui.button(this,"",Ui.color(this,"raised",muted),foreground);
        root.addView(title); root.addView(status); root.addView(hint);
        root.addView(openButton); root.addView(returnButton);
        openButton.setText(t("Open Android Settings", "Buka pengaturan Android", "Android設定を開く"));
        returnButton.setText(t("Return to app", "Kembali ke aplikasi", "アプリに戻る"));
        openButton.setOnClickListener(v -> launchSettings());
        returnButton.setOnClickListener(v -> returnToApp());
        setContentView(root);
        root.setFitsSystemWindows(true);
        getWindow().setStatusBarColor(Ui.color(this,"bg",Color.BLACK)); getWindow().setNavigationBarColor(Ui.color(this,"bg",Color.BLACK));
        if(light) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        updateLayout(isInPictureInPictureMode());
    }

    private String t(String en, String id, String ja) { return Lang.t(this,en,id,ja); }
    private TextView text(int color) {
        TextView v = new TextView(this); v.setTypeface(Ui.typeface(this,false,false)); v.setTextColor(color); v.setGravity(Gravity.CENTER);
        v.setPadding(0,dp(3),0,dp(3)); return v;
    }
    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }
    private boolean granted() { return usage ? DeviceAccess.usage(this) : DeviceAccess.overlay(this); }
    private void updateStatus() {
        if (status == null) return;
        boolean ok = granted();
        title.setText(usage ? t("Usage Access","Akses penggunaan","使用状況へのアクセス") : t("Overlay Access","Izin overlay","オーバーレイ権限"));
        status.setTextColor(ok ? good : warning);
        status.setText(ok ? t("✓ Granted","✓ Diizinkan","✓ 許可済み") : t("Not granted","Belum diizinkan","未許可"));
        hint.setText(ok ? t("Return with Back if needed","Jika perlu, tekan Kembali","必要なら戻るを押す") : t("Find System RPG and allow access","Cari System RPG lalu izinkan","System RPGを選び許可"));
    }
    private void updateLayout(boolean pip) {
        if (root == null) return;
        root.setPadding(dp(pip ? 5 : 24),dp(pip ? 4 : 24),dp(pip ? 5 : 24),dp(pip ? 4 : 24));
        root.setFitsSystemWindows(!pip);
        title.setTextSize(Ui.size(this,pip ? 12 : 22)); title.setTextColor(pip ? accent : foreground);
        status.setTextSize(Ui.size(this,pip ? 12 : 17)); hint.setTextSize(Ui.size(this,pip ? 10 : 15));
        openButton.setVisibility(pip || granted() ? View.GONE : View.VISIBLE);
        returnButton.setVisibility(pip || granted() ? View.GONE : View.VISIBLE);
        updateStatus();
    }
    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && !opened && !isFinishing()) {
            opened = true;
            root.post(() -> { if (!isFinishing() && hasWindowFocus()) launchSettings(); });
        }
    }
    private void launchSettings() {
        if (isFinishing() || isInPictureInPictureMode()) return;
        opened = true;
        if (granted()) { updateStatus(); returnToApp(); return; }
        deadline = SystemClock.elapsedRealtime() + MAX_CHECK_MS;
        Intent intent = new Intent(usage ? Settings.ACTION_USAGE_ACCESS_SETTINGS : Settings.ACTION_MANAGE_OVERLAY_PERMISSION);
        if (!usage) intent.setData(Uri.parse("package:" + getPackageName()));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        // Start the real system UI while foreground. PiP is best-effort only.
        entering = true;
        try { startActivity(intent); }
        catch (RuntimeException error) {
            entering = false;
            Toast.makeText(this,t("Open Android Settings manually","Buka pengaturan Android secara manual","Android設定を手動で開いてください"),Toast.LENGTH_LONG).show();
            returnToApp(); return;
        }
        tryEnterPip();
    }
    private void tryEnterPip() {
        if (!entering || isFinishing() || isInPictureInPictureMode()) return;
        try {
            if (enterPictureInPictureMode(new PictureInPictureParams.Builder().setAspectRatio(new Rational(4,3)).build())) entering = false;
        } catch (RuntimeException ignored) { /* System settings remain open. Ordinary Back flow works. */ }
        // A leave-hint callback may retry during this same handoff; never arm unrelated departures.
        handler.postDelayed(() -> entering = false, 1000);
    }
    @Override protected void onUserLeaveHint() { super.onUserLeaveHint(); tryEnterPip(); }
    @Override public void onPictureInPictureModeChanged(boolean pip, Configuration config) {
        super.onPictureInPictureModeChanged(pip,config);
        updateLayout(pip); scheduleCheck();
    }
    private final Runnable check = new Runnable() {
        @Override public void run() {
            if (!visible || !isInPictureInPictureMode() || isFinishing()) return;
            if (SystemClock.elapsedRealtime() >= deadline) { finish(); return; }
            updateStatus();
            if(granted() && !attemptedReturn){attemptedReturn=true;try { startActivity(new Intent(PermissionGuideActivity.this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP)); } catch(RuntimeException ignored){} }
            handler.postDelayed(this,1200);
        }
    };
    private void scheduleCheck() {
        handler.removeCallbacks(check);
        if (visible && isInPictureInPictureMode()) handler.post(check);
    }
    @Override protected void onStart() { super.onStart(); visible = true; updateStatus(); scheduleCheck(); }
    @Override protected void onResume() { super.onResume(); updateStatus(); if(opened && granted() && !isInPictureInPictureMode())returnToApp(); }
    @Override protected void onStop() {
        visible = false; entering = false; handler.removeCallbacks(check); super.onStop();
        if (opened && !isInPictureInPictureMode() && !isChangingConfigurations()) finish();
    }
    @Override protected void onDestroy() { if (current.get() == this) current.clear(); handler.removeCallbacksAndMessages(null); super.onDestroy(); }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putBoolean("opened",opened); b.putLong("deadline",deadline); }
    @Override public void onBackPressed() { returnToApp(); }
    private void returnToApp() {
        // Explicit user action; never automatically launch over the system settings screen.
        startActivity(new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP));
        finish();
    }
}
