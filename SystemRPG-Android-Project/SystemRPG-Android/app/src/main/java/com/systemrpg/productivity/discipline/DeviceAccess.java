package com.systemrpg.productivity.discipline;

import android.app.AppOpsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.os.Build;
import android.os.Process;
import android.provider.Settings;
import android.telecom.TelecomManager;
import java.util.*;

final class DeviceAccess {
    static boolean usage(Context c) {
        AppOpsManager a = c.getSystemService(AppOpsManager.class);
        if (a == null) return false;
        try {
            int mode = Build.VERSION.SDK_INT >= 29 ? a.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.getPackageName())
                : a.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.getPackageName());
            return mode == AppOpsManager.MODE_ALLOWED;
        } catch (RuntimeException e) { return false; }
    }
    static boolean overlay(Context c) { return Settings.canDrawOverlays(c); }
    static Set<String> protectedApps(Context c) {
        Set<String> safe = new HashSet<>(Arrays.asList(c.getPackageName(), "android", "com.android.systemui", "com.android.settings"));
        PackageManager pm = c.getPackageManager();
        Intent home = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
        for (ResolveInfo r : pm.queryIntentActivities(home, 0)) safe.add(r.activityInfo.packageName);
        Intent dial = new Intent(Intent.ACTION_DIAL);
        for (ResolveInfo r : pm.queryIntentActivities(dial, 0)) safe.add(r.activityInfo.packageName);
        try { TelecomManager t = c.getSystemService(TelecomManager.class); if (t != null && t.getDefaultDialerPackage() != null) safe.add(t.getDefaultDialerPackage()); } catch (RuntimeException ignored) {}
        return safe;
    }
    static SortedMap<String,String> candidates(Context c) {
        SortedMap<String,String> result = new TreeMap<>();
        Set<String> safe = protectedApps(c);
        PackageManager pm = c.getPackageManager();
        Intent launcher = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        for (ResolveInfo r : pm.queryIntentActivities(launcher, 0)) {
            ApplicationInfo a = r.activityInfo.applicationInfo;
            if (safe.contains(a.packageName) || authApp(a.packageName,r.loadLabel(pm).toString()) || (a.flags & (ApplicationInfo.FLAG_SYSTEM | ApplicationInfo.FLAG_UPDATED_SYSTEM_APP)) != 0) continue;
            result.put(a.packageName, r.loadLabel(pm).toString());
        }
        return result;
    }
    // Conservative heuristics: never claim every authentication app is identified.
    static boolean authApp(String pkg,String label){String p=pkg.toLowerCase(Locale.ROOT),n=label.toLowerCase(Locale.ROOT);return p.contains("authenticator")||p.equals("com.azure.authenticator")||p.equals("com.authy.authy")||p.equals("com.beemdevelopment.aegis")||p.equals("com.duosecurity.duomobile")||p.equals("org.fedorahosted.freeotp")||n.contains("authenticator")||n.contains("authentification");}
    static SortedMap<String,String> visibleApps(Context c) {
        SortedMap<String,String> result = new TreeMap<>(); PackageManager pm=c.getPackageManager();
        for(ResolveInfo r:pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER),0)) result.put(r.activityInfo.packageName,r.loadLabel(pm).toString());
        return result;
    }
    static String label(Context c, String p) {
        try { return c.getPackageManager().getApplicationLabel(c.getPackageManager().getApplicationInfo(p, 0)).toString(); }
        catch (PackageManager.NameNotFoundException e) { return p; }
    }
}
