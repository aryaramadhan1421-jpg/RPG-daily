package com.systemrpg.productivity.discipline;
import android.content.Context;
final class Lang {
    static String code(Context c){return DisciplineStore.prefs(c).getString("language","en");}
    static String t(Context c,String en,String id,String ja){switch(code(c)){case "id":return id;case "ja":return ja;default:return en;}}
    static String error(Context c,String message){
        if(message!=null)switch(message){
            case "Grant required permissions first": return t(c,"Grant required permissions first","Berikan izin yang diperlukan terlebih dahulu","先に必要な権限を許可してください");
            case "Select eligible apps": return t(c,"Select eligible apps","Pilih aplikasi yang dapat dibatasi","制限可能なアプリを選択してください");
            case "Invalid rule": return t(c,"Invalid rule","Aturan tidak valid","無効な制限ルールです");
            case "Invalid schedule": return t(c,"Invalid schedule","Jadwal tidak valid","無効なスケジュールです");
            case "Restriction no longer exists": return t(c,"Restriction no longer exists","Pembatasan sudah tidak tersedia","制限が存在しません");
            case "Confirmation does not match": return t(c,"Confirmation does not match","Konfirmasi tidak cocok","確認の入力が一致しません");
            case "Schedule overlaps an existing rule. Edit that rule.": return t(c,"Schedule overlaps an existing rule. Edit that rule.","Jadwal bertabrakan dengan aturan lain. Edit aturan tersebut.","既存の制限と時間が重なっています。その制限を編集してください。");
            case "An app already has this restriction. Edit the existing rule.": return t(c,"An app already has this restriction. Edit the existing rule.","Aplikasi sudah memiliki pembatasan ini. Edit aturan yang ada.","アプリには既にこの制限があります。既存の制限を編集してください。");
        }
        return t(c,"Unable to save restriction","Pembatasan gagal disimpan","制限を保存できません");
    }
}
