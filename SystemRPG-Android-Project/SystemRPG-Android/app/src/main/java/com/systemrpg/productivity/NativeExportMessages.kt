package com.systemrpg.productivity

/** Pure export-result messages; Activity retains toast durations and lifecycle. */
internal object NativeExportMessages {
    fun streak(lang: String, success: Boolean): String = when(lang){
        "id" -> if(success) "PNG tersimpan" else "PNG gagal diproses"
        "ja" -> if(success) "PNGを保存しました" else "PNGの処理に失敗しました"
        else -> if(success) "PNG saved" else "Unable to process PNG"
    }

    fun backup(lang: String, success: Boolean): String = when (lang) {
        "ja" -> if (success) "バックアップを保存しました" else "バックアップの保存に失敗しました"
        "en" -> if (success) "Backup saved" else "Backup save failed"
        else -> if (success) "Backup berhasil disimpan" else "Backup gagal disimpan"
    }

    fun csv(lang: String, success: Boolean): String = when (lang) {
        "ja" -> if (success) "CSVを保存しました" else "CSVの保存に失敗しました"
        "en" -> if (success) "CSV saved" else "CSV save failed"
        else -> if (success) "CSV berhasil disimpan" else "CSV gagal disimpan"
    }
}
