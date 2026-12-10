package com.systemrpg.productivity;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.graphics.Color;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.widget.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

public final class HunterDisciplineActivity extends Activity {
    private LinearLayout body;
    private android.content.SharedPreferences prefs;
    private boolean light;
    private int ink, muted;
    private final ExecutorService executor=Executors.newSingleThreadExecutor();
    private String t(String id,String en,String ja){return DisciplineData.tr(this,id,en,ja);}
    @Override protected void onCreate(Bundle saved){
        light=getIntent().getBooleanExtra("light",false);
        setTheme(light?android.R.style.Theme_Material_Light_NoActionBar:android.R.style.Theme_Material_NoActionBar);
        super.onCreate(saved);
        prefs=DisciplineData.prefs(this);
        String lang=getIntent().getStringExtra("lang");if("en".equals(lang)||"id".equals(lang)||"ja".equals(lang))prefs.edit().putString("lang",lang).apply();
        ink=light?0xff14243a:Color.WHITE;muted=light?0xff42536a:0xffa9bed6;
        getWindow().setStatusBarColor(light?0xffe8eef7:0xff0d1622);
        getWindow().setNavigationBarColor(light?0xffe8eef7:0xff0d1622);
        if(light)getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|(android.os.Build.VERSION.SDK_INT>=26?android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR:0));
    }
    @Override protected void onResume(){super.onResume();render();}
    @Override protected void onDestroy(){executor.shutdownNow();super.onDestroy();}
    private int dp(float n){return (int)(getResources().getDisplayMetrics().density*n+.5f);}
    private TextView label(String s,int size,boolean heading){
        TextView v=new TextView(this);v.setText(s);v.setTextSize(size);v.setTextColor(heading?ink:muted);v.setPadding(0,dp(heading?14:5),0,dp(8));if(heading)v.setTypeface(null,android.graphics.Typeface.BOLD);body.addView(v);return v;
    }
    private Button button(String title,Runnable action){
        Button b=new Button(this);b.setAllCaps(false);b.setText(title);b.setOnClickListener(v->action.run());body.addView(b,new LinearLayout.LayoutParams(-1,-2));return b;
    }
    private void toggle(String key,boolean def,String title){
        Switch s=new Switch(this);s.setText(title);s.setTextColor(ink);s.setPadding(0,dp(8),0,dp(8));s.setChecked(prefs.getBoolean(key,def));body.addView(s);
        s.setOnCheckedChangeListener((v,on)->{
            if(key.equals("enabled")&&on&&(!prefs.getBoolean("consent",false)||!HunterDisciplineService.isConnected())){
                s.setChecked(false);new AlertDialog.Builder(this).setMessage(t("Aktifkan aksesibilitas terlebih dahulu.","Enable accessibility access first.","先にユーザー補助アクセスを有効にしてください。")).setPositiveButton(android.R.string.ok,null).show();return;
            }
            prefs.edit().putBoolean(key,on).apply();
        });
    }
    private void openSystem(String action){
        try{startActivity(new Intent(action));}catch(Exception e){new AlertDialog.Builder(this).setMessage(t("Pengaturan tidak tersedia di perangkat ini.","Settings unavailable on this device.","この端末では設定を開けません。")).setPositiveButton(android.R.string.ok,null).show();}
    }
    private void disclosure(){
        new AlertDialog.Builder(this).setTitle(t("Izin aksesibilitas","Accessibility access","ユーザー補助アクセス"))
            .setMessage(t("Hunter Discipline membaca nama paket aplikasi yang sedang dibuka untuk menjalankan aturan pilihanmu. Tidak membaca isi layar, pesan, atau kata sandi; tidak mengirim data. Layar pembatas dapat dilewati dan dinonaktifkan kapan saja. Penggunaan akses ini opsional.","Hunter Discipline reads the foreground app package to apply the rules you choose. It does not read screen content, messages or passwords, or send data. The gate can be bypassed or disabled at any time. This access is optional.","Hunter Disciplineは選択した制限のために前面アプリのパッケージ名を確認します。画面の内容、メッセージ、パスワードの読み取りやデータ送信は行いません。制限はいつでも解除・無効化できます。利用は任意です。"))
            .setNegativeButton(android.R.string.cancel,null)
            .setPositiveButton(t("Setuju & buka pengaturan","Agree & open settings","同意して設定を開く"),(d,w)->{prefs.edit().putBoolean("consent",true).apply();openSystem(Settings.ACTION_ACCESSIBILITY_SETTINGS);}).show();
    }
    private void usageDisclosure(){
        new AlertDialog.Builder(this).setTitle(t("Akses penggunaan","Usage access","使用状況へのアクセス"))
            .setMessage(t("Diperlukan untuk memperkirakan durasi penggunaan harian aplikasi pilihan. Data dibaca secara lokal dan riwayat penggunaan tidak disimpan oleh Hunter Discipline. Tanpa akses ini, batas harian tidak aktif.","Required to estimate daily use of selected apps. Data is read locally; Hunter Discipline does not store usage history. Without it, daily limits do not apply.","選択したアプリの一日の利用時間を推定するために必要です。端末内で読み取り、利用履歴は保存しません。許可なしでは日次制限は動作しません。"))
            .setNegativeButton(android.R.string.cancel,null).setPositiveButton(t("Buka pengaturan","Open settings","設定を開く"),(d,w)->openSystem(Settings.ACTION_USAGE_ACCESS_SETTINGS)).show();
    }
    private String fmt(int m){return String.format(Locale.ROOT,"%02d:%02d",m/60,m%60);}
    private void timeButton(String key,int def,String title){
        int m=prefs.getInt(key,def);
        button(title+" · "+fmt(m),()->new TimePickerDialog(this,(view,h,min)->{prefs.edit().putInt(key,h*60+min).apply();render();},m/60,m%60,true).show());
    }
    private String name(String pkg){try{return getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(pkg,0)).toString();}catch(Exception e){return pkg;}}
    private void editLimit(String pkg,boolean existing){
        NumberPicker picker=new NumberPicker(this);picker.setMinValue(1);picker.setMaxValue(720);picker.setWrapSelectorWheel(false);picker.setValue(Math.max(1,Math.min(720,DisciplineData.apps(this).optInt(pkg,30))));
        LinearLayout layout=new LinearLayout(this);layout.setGravity(Gravity.CENTER);layout.setOrientation(LinearLayout.VERTICAL);TextView note=new TextView(this);note.setText(t("Menit per hari","Minutes per day","一日の分数"));layout.addView(note);layout.addView(picker);
        AlertDialog.Builder d=new AlertDialog.Builder(this).setTitle(name(pkg)).setView(layout).setNegativeButton(android.R.string.cancel,null).setPositiveButton(t("Simpan","Save","保存"),(dialog,w)->{
            picker.clearFocus();JSONObject o=DisciplineData.apps(this);if(DisciplineData.eligible(this,pkg))try{o.put(pkg,picker.getValue());prefs.edit().putString("apps",o.toString()).apply();}catch(JSONException ignored){}render();
        });
        if(existing)d.setNeutralButton(t("Hapus aturan","Remove rule","制限を削除"),(dialog,w)->{JSONObject o=DisciplineData.apps(this);o.remove(pkg);prefs.edit().putString("apps",o.toString()).apply();render();});
        d.show();
    }
    private void chooseApp(){
        PackageManager pm=getPackageManager();Intent query=new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        List<ResolveInfo> found=pm.queryIntentActivities(query,0);
        TreeMap<String,String> choices=new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
        JSONObject chosen=DisciplineData.apps(this);
        for(ResolveInfo x:found){String p=x.activityInfo.packageName;if(!chosen.has(p)&&DisciplineData.eligible(this,p))choices.put(name(p)+" · "+p,p);}
        String[] names=choices.keySet().toArray(new String[0]);
        if(names.length==0){new AlertDialog.Builder(this).setMessage(t("Tidak ada aplikasi pengguna lain yang memenuhi syarat.","No other eligible user-installed apps.","追加可能なアプリがありません。")).setPositiveButton(android.R.string.ok,null).show();return;}
        new AlertDialog.Builder(this).setTitle(t("Pilih aplikasi","Choose an app","アプリを選択")).setItems(names,(d,w)->editLimit(choices.get(names[w]),false)).setNegativeButton(android.R.string.cancel,null).show();
    }
    private void render(){
        if(isFinishing())return;
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(light?0xfff3f6fb:0xff101b29);
        body=new LinearLayout(this);body.setOrientation(LinearLayout.VERTICAL);body.setPadding(dp(18),dp(14),dp(18),dp(24));scroll.addView(body);setContentView(scroll);
        scroll.setOnApplyWindowInsetsListener((v,insets)->{v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets;});scroll.requestApplyInsets();
        button(t("‹ Kembali","‹ Back","‹ 戻る"),this::finish);
        label("SYSTEM RPG",12,false);label("Hunter Discipline",26,true);
        label(t("Kontrol distraksi sesuai pilihanmu. Tidak ada penalti RPG.","Control distractions on your terms. No RPG penalty.","自分のルールで集中を守る。RPGペナルティなし。"),15,false);
        label(t("Izin & status","Access & status","権限と状態"),18,true);
        label(t("Aksesibilitas: ","Accessibility: ","ユーザー補助: ")+(HunterDisciplineService.isConnected()?t("Terhubung","Connected","接続中"):t("Belum terhubung","Not connected","未接続")),15,false);
        button(t("Atur aksesibilitas","Configure accessibility","ユーザー補助の設定"),this::disclosure);
        button(t("Perbarui status izin","Refresh access status","権限状態を更新"),this::render);
        label(t("Akses penggunaan: ","Usage access: ","使用状況へのアクセス: ")+(DisciplineData.usageAccess(this)?t("Diizinkan","Granted","許可済み"):t("Tidak diizinkan","Not granted","未許可")),15,false);
        button(t("Atur akses penggunaan","Configure usage access","使用状況の設定"),this::usageDisclosure);
        toggle("enabled",false,t("Aktifkan Hunter Discipline","Enable Hunter Discipline","Hunter Disciplineを有効化"));
        label(t("Aturan","Rules","ルール"),18,true);
        toggle("daily",true,t("Batas penggunaan harian","Daily app limit","一日の利用時間制限"));
        label(t("Durasi adalah perkiraan sejak tengah malam waktu lokal.","Usage is estimated since local midnight.","利用時間は端末の午前0時からの推定値です。"),13,false);
        toggle("scheduled",false,t("Pembatasan terjadwal setiap hari","Daily scheduled restriction","毎日の時間帯制限"));
        timeButton("start",480,t("Mulai","Start","開始"));
        timeButton("end",720,t("Selesai","End","終了"));
        label(t("Jam mulai dan selesai sama berarti jadwal tidak aktif. Jadwal dapat melewati tengah malam.","Equal start/end disables the schedule. Overnight schedules are supported.","開始と終了が同じ場合は無効。日付をまたぐ設定も可能。"),13,false);
        toggle("dungeon",true,"Dungeon Lock");
        label(t("Pembatasan Dungeon berakhir saat sesi asli selesai atau dibatalkan.","Dungeon restrictions end when the actual focus session finishes or is cancelled.","集中セッションの完了・中止でDungeon制限を解除。"),13,false);
        toggle("strict",false,t("Strict Mode · jeda 60 detik","Strict Mode · 60-second wait","Strict Mode・60秒待機"));
        label(t("Normal: jeda 5 menit langsung. Strict: tunggu 60 detik. Akses darurat tetap langsung.","Normal: immediate 5-minute break. Strict: wait 60 seconds. Emergency access remains immediate.","通常はすぐに5分休憩。Strictは60秒待機。緊急アクセスは即時。"),13,false);
        label(t("Aplikasi pilihan","Selected apps","選択したアプリ"),18,true);
        button(t("+ Pilih aplikasi","+ Choose app","+ アプリを選択"),this::chooseApp);
        JSONObject apps=DisciplineData.apps(this);
        for(Iterator<String> i=apps.keys();i.hasNext();){
            String pkg=i.next();int limit=apps.optInt(pkg,30);
            button(name(pkg)+" · "+limit+" min",()->editLimit(pkg,true));
            TextView stat=label(DisciplineData.eligible(this,pkg)?t("Ketuk untuk ubah atau hapus aturan.","Tap to edit or remove the rule.","タップして編集・削除。"):t("Aplikasi dikecualikan / tidak tersedia.","App exempt or unavailable.","制限対象外または利用不可。"),13,false);
            if(DisciplineData.eligible(this,pkg)&&DisciplineData.usageAccess(this)&&!executor.isShutdown()){
                executor.execute(()->{long use=DisciplineData.usage(this,pkg,System.currentTimeMillis());runOnUiThread(()->{if(!isFinishing()&&stat.isAttachedToWindow()&&use>=0)stat.setText(t("Hari ini: ","Today: ","今日: ")+(use/60000)+" / "+limit+" min");});});
            }
        }
        label(t("Aplikasi sistem (kecuali YouTube), launcher, telepon/SMS default, keyboard aktif, dan SYSTEM RPG dikecualikan. Pilih hanya aplikasi yang ingin dibatasi; jangan pilih aplikasi penting lainnya. Pengaturan ini lokal pada perangkat.","System apps (except YouTube), launchers, default phone/SMS, active keyboard and SYSTEM RPG are exempt. Only choose distracting apps; leave other essential apps unselected. Settings stay on this device.","システムアプリ（YouTubeを除く）、ホーム、標準電話/SMS、使用中のキーボード、SYSTEM RPGは対象外。重要なアプリは選択しないでください。設定は端末内に保存。"),13,false);
    }
}
