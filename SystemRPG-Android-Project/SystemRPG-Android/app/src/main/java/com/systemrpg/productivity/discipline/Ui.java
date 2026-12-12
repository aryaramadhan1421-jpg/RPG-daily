package com.systemrpg.productivity.discipline;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.View;
import android.widget.*;

final class Ui {
    static final int BG=Color.rgb(14,22,40), PANEL=Color.rgb(23,38,66), TEXT=Color.rgb(235,245,250), MUTED=Color.rgb(170,190,209), CYAN=Color.rgb(151,191,247), RED=Color.rgb(255,155,159);
    static int color(Context c,String key,int fallback){try{return Color.parseColor(DisciplineStore.prefs(c).getString("color_"+key,""));}catch(Exception e){return fallback;}}
    static float size(Context c,int sp){return sp*DisciplineStore.prefs(c).getFloat("fontScale",1f);}
    // Reuse the bundled host font when Android can load it; WOFF2 is WebView-only.
    private static Typeface outfit;
    static Typeface typeface(Context c, boolean heading, boolean bold){
        String family=DisciplineStore.prefs(c).getString("fontFamily","clean");
        Typeface base=Typeface.DEFAULT;
        String mapped=NativeAppearance.font(family,heading);
        if("outfit".equals(mapped)){try{if(outfit==null)outfit=Typeface.createFromAsset(c.getAssets(),"fonts/Outfit.ttf");base=outfit;}catch(Exception ignored){}}
        else if("monospace".equals(mapped))base=Typeface.MONOSPACE;
        else if("serif".equals(mapped))base=Typeface.SERIF;
        else base=Typeface.SANS_SERIF;
        return Typeface.create(base,bold?Typeface.BOLD:Typeface.NORMAL);
    }
    static int dp(Context c, int v) { return Math.round(v*c.getResources().getDisplayMetrics().density); }
    static GradientDrawable shape(Context c, int color, int stroke) { GradientDrawable d = new GradientDrawable(); d.setColor(color); d.setCornerRadius(dp(c,10)); if(stroke!=0)d.setStroke(dp(c,1),stroke);return d; }
    static LinearLayout column(Context c) { LinearLayout l = new LinearLayout(c); l.setOrientation(LinearLayout.VERTICAL); return l; }
    static TextView text(Context c, String text, int sp, int color, boolean bold) { TextView v = new TextView(c); v.setText(text);v.setTextSize(size(c,sp));v.setTextColor(color);v.setTypeface(typeface(c,bold,bold));v.setLineSpacing(dp(c,3),1);return v; }
    static void add(LinearLayout l, View v, int top) { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1,-2);p.topMargin=dp(l.getContext(),top); l.addView(v,p); }
    static Button button(Context c,String text,int bg,int fg) { Button b=new Button(c);b.setText(text);b.setTextSize(size(c,15));b.setTextColor(fg);b.setAllCaps(false);b.setTypeface(typeface(c,false,true));b.setMinHeight(dp(c,48));b.setPadding(dp(c,10),dp(c,8),dp(c,10),dp(c,8));b.setBackground(shape(c,bg,0));return b; }
    static LinearLayout panel(Context c) { LinearLayout l=column(c);l.setBackground(shape(c,color(c,"panel",PANEL),color(c,"line",Color.rgb(45,74,93))));int p=dp(c,14);l.setPadding(p,p,p,p);return l; }
}
