/* SYSTEM RPG V8.9: original schematic stroke guides. Beginner selection, not an official JLPT syllabus.
 * Coordinates in 100×100; stroke order follows standard Japanese conventions.
 * Examples are original learner glosses. Do not confuse geometric guides with calligraphy or OCR.
 */
(function(){'use strict';
// character|ID meaning|EN meaning|JA explanation|common on|common kun|word,reading,ID,EN;...|ordered paths
const rows=`一|Satu|One|ひとつ|イチ・イツ|ひと・ひと(つ)|一つ,ひとつ,satu,one;一年,いちねん,satu tahun,one year|M18 50 L82 48
二|Dua|Two|ふたつ|ニ|ふた・ふた(つ)|二つ,ふたつ,dua,two;二月,にがつ,Februari,February|M25 32 L75 30;M13 72 L87 70
三|Tiga|Three|みっつ|サン|み・みっ(つ)|三つ,みっつ,tiga,three;三月,さんがつ,Maret,March|M24 22 L76 20;M30 48 L70 46;M12 79 L88 77
四|Empat|Four|よっつ|シ|よ・よん・よっ(つ)|四つ,よっつ,empat,four;四月,しがつ,April,April|M18 22 L18 80;M18 22 L82 22 L82 80;M40 23 Q41 50 26 57;M59 23 L59 48 Q60 55 72 54;M18 80 L82 80
五|Lima|Five|いつつ|ゴ|いつ・いつ(つ)|五つ,いつつ,lima,five;五月,ごがつ,Mei,May|M23 18 L78 18;M43 18 L33 76;M22 45 L67 45 L63 76;M12 80 L88 80
六|Enam|Six|むっつ|ロク|む・むっ(つ)|六つ,むっつ,enam,six;六月,ろくがつ,Juni,June|M46 12 L55 27;M15 35 L85 35;M38 54 L17 82;M62 54 L83 80
七|Tujuh|Seven|ななつ|シチ|なな・なな(つ)|七つ,ななつ,tujuh,seven;七月,しちがつ,Juli,July|M12 39 L86 30;M42 13 L42 74 Q42 87 56 87 L77 87 Q84 87 85 73
八|Delapan|Eight|やっつ|ハチ|や・やっ(つ)|八つ,やっつ,delapan,eight;八月,はちがつ,Agustus,August|M39 23 Q35 58 12 80;M59 20 Q65 57 88 80
九|Sembilan|Nine|ここのつ|キュウ・ク|ここの・ここの(つ)|九つ,ここのつ,sembilan,nine;九月,くがつ,September,September|M45 12 Q42 66 14 85;M18 32 L67 32 L64 71 Q63 85 76 85 L84 85 Q88 83 88 70
十|Sepuluh|Ten|とお|ジュウ・ジッ|とお・と|十日,とおか,tanggal sepuluh,tenth day;十月,じゅうがつ,Oktober,October|M12 38 L88 38;M50 12 L50 90
日|Hari / matahari|Day / sun|ひ・太陽|ニチ・ジツ|ひ・か|日本,にほん,Jepang,Japan;毎日,まいにち,setiap hari,every day;今日,きょう,hari ini,today|M25 15 L25 85;M25 15 L75 15 L75 85;M25 49 L75 49;M25 85 L75 85
月|Bulan|Moon / month|つき・月|ゲツ・ガツ|つき|月曜日,げつようび,Senin,Monday;今月,こんげつ,bulan ini,this month|M32 13 L31 54 Q28 79 15 89;M32 13 L75 13 L75 83 Q75 92 62 87;M32 38 L75 38;M30 61 L75 61
火|Api|Fire|ひ|カ|ひ・ほ|火曜日,かようび,Selasa,Tuesday;火山,かざん,gunung berapi,volcano|M20 30 Q26 46 16 53;M78 27 L63 48;M49 10 Q52 60 12 88;M48 50 Q63 77 88 88
水|Air|Water|みず|スイ|みず|水,みず,air,water;水曜日,すいようび,Rabu,Wednesday|M50 11 L50 86 Q50 90 38 84;M12 34 L38 34 Q30 63 12 75;M78 23 L56 43;M53 40 Q63 65 90 80
木|Pohon / kayu|Tree / wood|き|モク・ボク|き・こ|木曜日,もくようび,Kamis,Thursday;木,き,pohon,tree|M12 35 L88 35;M50 10 L50 90;M49 36 Q36 63 12 80;M52 37 Q65 64 88 79
金|Emas / uang|Gold / money|きん・お金|キン・コン|かね・かな|お金,おかね,uang,money;金曜日,きんようび,Jumat,Friday|M50 10 Q35 33 10 44;M50 10 Q65 33 90 44;M30 43 L70 43;M20 59 L80 59;M50 43 L50 85;M30 65 L36 77;M70 65 L63 77;M12 86 L88 86
土|Tanah|Earth / soil|つち|ド・ト|つち|土曜日,どようび,Sabtu,Saturday;土地,とち,tanah,land|M22 38 L78 38;M50 12 L50 84;M10 85 L90 85
人|Orang|Person|ひと|ジン・ニン|ひと|一人,ひとり,satu orang,one person;日本人,にほんじん,orang Jepang,Japanese person|M54 12 Q48 63 12 88;M49 46 Q66 74 88 88
大|Besar|Big|おおきい|ダイ・タイ|おお・おお(きい)|大きい,おおきい,besar,big;大学,だいがく,universitas,university|M12 34 L88 34;M51 10 Q48 63 12 88;M49 40 Q65 73 89 88
小|Kecil|Small|ちいさい|ショウ|ちい(さい)・こ・お|小さい,ちいさい,kecil,small;小学校,しょうがっこう,SD,elementary school|M50 11 L50 83 Q50 90 36 83;M30 39 Q25 57 12 68;M70 39 L88 65
中|Tengah / dalam|Middle / inside|なか|チュウ|なか|中国,ちゅうごく,Tiongkok,China;中,なか,dalam,inside|M20 27 L20 68;M20 27 L80 27 L80 68;M20 68 L80 68;M50 10 L50 90
上|Atas|Above / up|うえ|ジョウ・ショウ|うえ・あ(がる)・のぼ(る)|上,うえ,atas,above;上手,じょうず,mahir,skilled|M48 15 L48 81;M48 42 L75 42;M12 82 L88 82
下|Bawah|Below / down|した|カ・ゲ|した・さ(がる)・くだ(る)|下,した,bawah,below;地下,ちか,bawah tanah,underground|M12 20 L88 20;M48 20 L48 89;M49 43 L74 58
山|Gunung|Mountain|やま|サン|やま|山,やま,gunung,mountain;富士山,ふじさん,Gunung Fuji,Mount Fuji|M50 12 L50 80;M18 35 L18 80 L82 80;M82 34 L82 84
川|Sungai|River|かわ|セン|かわ|川,かわ,sungai,river;川辺,かわべ,tepi sungai,riverside|M23 13 L23 50 Q23 73 12 87;M50 18 L50 82;M79 11 L79 90
田|Sawah|Rice field|た|デン|た|田,た,sawah,rice field;田んぼ,たんぼ,sawah,rice paddy|M17 18 L17 82;M17 18 L83 18 L83 82;M50 18 L50 82;M17 50 L83 50;M17 82 L83 82
口|Mulut|Mouth|くち|コウ・ク|くち|口,くち,mulut,mouth;入口,いりぐち,pintu masuk,entrance|M20 22 L20 80;M20 22 L80 22 L80 80;M20 80 L80 80
目|Mata|Eye|め|モク・ボク|め・ま|目,め,mata,eye;目上,めうえ,senior,superior|M26 12 L26 88;M26 12 L74 12 L74 88;M26 37 L74 37;M26 62 L74 62;M26 88 L74 88
本|Buku / asal|Book / origin|ほん・もと|ホン|もと|本,ほん,buku,book;日本,にほん,Jepang,Japan|M12 30 L88 30;M50 10 L50 90;M48 31 Q35 56 12 73;M52 31 Q64 58 88 73;M32 69 L68 69
手|Tangan|Hand|て|シュ|て・た|手,て,tangan,hand;上手,じょうず,mahir,skilled|M76 12 Q50 22 23 25;M21 41 L80 41;M10 60 L90 60;M51 21 L51 83 Q51 91 36 85
入|Masuk|Enter|はいる|ニュウ|い(る)・はい(る)|入る,はいる,masuk,enter;入口,いりぐち,pintu masuk,entrance|M44 30 Q35 68 12 86;M44 12 Q56 57 88 86
出|Keluar|Exit / leave|でる|シュツ・スイ|で(る)・だ(す)|出る,でる,keluar,leave;出口,でぐち,pintu keluar,exit|M50 10 L50 84;M23 20 L23 43 L77 43;M77 19 L77 45;M16 54 L16 83 L84 83;M84 54 L84 86
力|Tenaga|Power|ちから|リョク・リキ|ちから|力,ちから,tenaga,power;体力,たいりょく,stamina,physical strength|M17 30 L80 30 Q80 69 72 84 Q67 91 54 83;M52 10 Q48 62 15 88
女|Perempuan|Woman|おんな|ジョ・ニョ・ニョウ|おんな・め|女の子,おんなのこ,anak perempuan,girl;女性,じょせい,perempuan,woman|M48 10 Q39 44 25 58 L77 86;M72 32 Q61 68 19 87;M11 39 L89 39
子|Anak|Child|こども|シ・ス|こ|子ども,こども,anak,child;女子,じょし,perempuan,girl|M24 17 L76 17 L50 38;M50 38 L50 83 Q50 90 35 83;M11 50 L89 50
天|Langit|Sky / heaven|そら|テン|あめ・あま|天気,てんき,cuaca,weather;天,てん,langit,heaven|M22 18 L78 18;M12 40 L88 40;M51 18 Q50 62 12 88;M50 43 Q65 74 88 88`;
window.V89Kanji=Object.freeze(rows.split('\n').map(row=>{const [char,id,en,ja,on,kun,examples,paths]=row.split('|');return Object.freeze({char,id,en,ja,on,kun,examples:examples.split(';').map(w=>w.split(',')),paths:paths.split(';')});}));
})();
