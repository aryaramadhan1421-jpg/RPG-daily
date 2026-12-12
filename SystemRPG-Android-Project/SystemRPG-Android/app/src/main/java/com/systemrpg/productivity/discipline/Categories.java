package com.systemrpg.productivity.discipline;
import android.content.Context;import android.content.pm.ApplicationInfo;import java.util.Locale;
final class Categories {
 static String get(Context c,String p){String saved=DisciplineStore.prefs(c).getString("cat_"+p,"");if(!saved.isEmpty()&&!saved.equals("Other"))return saved;String k=p.toLowerCase(Locale.ROOT);
 if(k.contains("instagram")||k.contains("facebook")||k.contains("twitter")||k.contains("tiktok")||k.contains("zhiliao")||k.contains("barcelona"))return "Social Media";
 if(k.contains("youtube")||k.contains("netflix")||k.contains("spotify"))return "Entertainment";
 if(k.contains("whatsapp")||k.contains("telegram")||k.contains("messaging")||k.contains("gmail"))return "Communication";
 if(k.contains("duolingo"))return "Education";
 if(k.contains("openai")||k.contains("hunterdiscipline")||k.contains("rpgdaily"))return "Productivity";
 if(k.contains("chrome")||k.contains("browser"))return "Utilities";
 try{switch(c.getPackageManager().getApplicationInfo(p,0).category){case ApplicationInfo.CATEGORY_GAME:return "Games";case ApplicationInfo.CATEGORY_AUDIO:case ApplicationInfo.CATEGORY_VIDEO:case ApplicationInfo.CATEGORY_IMAGE:return "Entertainment";case ApplicationInfo.CATEGORY_SOCIAL:return "Social Media";case ApplicationInfo.CATEGORY_PRODUCTIVITY:return "Productivity";case ApplicationInfo.CATEGORY_MAPS:return "Utilities";case ApplicationInfo.CATEGORY_NEWS:return "News";default:break;}}catch(Exception ignored){}return "Uncategorized";
 }
}