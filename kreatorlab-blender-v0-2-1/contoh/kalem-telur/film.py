"""Contoh film gaya KALEM: "Telur Siapa Ini?" (dua adegan: dapur pagi, pos ronda malam; 18 shot, ±37 detik).
Baca ini sebelum menulis film baru: tiap adegan = set + cahaya + tokoh + benda, tiap shot = fungsi atur + kamera.

  blender -b --factory-startup -P film.py -- --adegan dapur --stills --kecil          (cek susunan, cepat)
  python3 lihat.py [--hd]                                                              (semua adegan + lembar ber-grade)
  python3 render.py                                                                    (film penuh)"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from mesin import kalem as KL, dasar as D, boneka as B, kampung as K, benda as BD, lembut as G

R = math.radians
KL.siapkan(__file__)
kata, mulai, ease, kam, dekat, hadap, yaw_ke = KL.kata, KL.mulai, KL.ease, KL.kam, KL.dekat, KL.hadap, KL.yaw_ke
pose, duduk, sembunyi = KL.pose, KL.duduk, KL.sembunyi
c, ct, HD = KL.c, KL.ct, KL.HD

# nama shot: (detik mulai, adegan). Satu tabel untuk semua adegan. Potong TEPAT di kata: kata(baris, kata) - 0,10;
# shot yang dibuka oleh kalimat tokoh mulai sedikit sebelum barisnya: mulai(baris) - 0,06.
KL.jadwal({
    "1_lebar_dapur": (0.0, "dapur"),
    "2_sisip_rak": (kata("01_nabel", "nambah") - 0.10, "dapur"),
    "3_dekat_ibu_pusing": (kata("01_nabel", "ibu") - 0.10, "dapur"),
    "4_ibu_curiga": (mulai("02_ibu") - 0.06, "dapur"),
    "5_bapak_teh": (mulai("03_nabel") - 0.06, "dapur"),
    "6_sisip_gelas": (kata("03_nabel", "gelasnya") - 0.10, "dapur"),
    "7_dekat_bapak": (mulai("04_bapak") - 0.06, "dapur"),
    "8_dekat_nabel": (mulai("05_nabel") - 0.06, "dapur"),
    "9_lebar_ronda": (kata("05_nabel", "jadi") - 0.10, "ronda"),
    "10_dekat_kakek": (mulai("06_kakek") - 0.06, "ronda"),
    "11_kakek_nabel": (kata("06_kakek", "dadar") - 0.10, "ronda"),
    "12_dekat_kakek_peci": (mulai("07_nabel") - 0.06, "ronda"),
    "13_dekat_kakek_bisik": (mulai("08_kakek") - 0.06, "ronda"),
    "14_lebar_bapak_datang": (mulai("09_nabel") - 0.10, "ronda"),
    "15_ibu_muncul": (kata("09_nabel", "tapi") - 0.10, "ronda"),
    "16_dekat_ibu_tegas": (mulai("10_ibu") - 0.06, "ronda"),
    "17_lebar_warung": (mulai("11_nabel") - 0.06, "ronda"),
    "18_dekat_nabel_tempe": (kata("11_nabel", "gue") - 0.15, "ronda"),
}, grade={"dapur": "siang", "ronda": "biru"})


def tokoh_nabel(busana):
    if busana == "seragam": return B.Boneka("nabel", kulit="#c98d58", rambut="balok", busana="seragam", papan_nama="NABEL", coll=ct, seed=11)
    return B.Boneka("nabel", kulit="#c98d58", rambut="balok", busana="kaos", baju="#3f5f8a", celana="#4a4f5c", coll=ct, seed=11)


def tokoh_ibu(): return B.Boneka("ibu", kulit="#c48a57", tutup="hijab", warna_tutup="#6cb0c0", busana="daster", baju="#dc9a70", coll=ct, seed=3)


def tokoh_bapak(): return B.Boneka("bapak", kulit="#b77a48", rambut="jambul", warna_rambut="#211f1e", busana="singlet", tubuh="gendut", kumis="#1b1514",
                                   sarung=("#4a4a36", "#a88f5c", "#6b3a2c"), coll=ct, seed=8)


# ================================================================== ADEGAN DAPUR (pagi)
if KL.ADEGAN == "dapur":
    KL.sc.view_settings.exposure = -0.35
    D.langit("#f3e6cc", "#cdd8e2", kuat=0.3, putih=0.5)
    # bahan bernama sama dibuat lebih dulu, jadi K.dapur memakai warna ini (dinding hijau pupus, ubin mint)
    B.cat("dinding_dapur", "#a3bfae", kasar=0.9, skala=1.5)
    B.cat("keramik_dinding", "#dde8e3", kasar=0.25, kilap=0.6, pola="ubin_xz", pola_warna="#a8bfb8", pola_skala=3.1)
    B.cat("keramik_dinding_s", "#dde8e3", kasar=0.25, kilap=0.6, pola="ubin_yz", pola_warna="#a8bfb8", pola_skala=3.1)
    K.dapur((0, 0, 0), c, ct)
    sun = D.matahari(kuat=9.5 if HD else 8.0, warna="#ffd49a", sudut=2.0 if HD else 3.0); K.arah(sun, (-0.25, -1.0, -0.55))
    D.lampu("isi", (0, -1.5, 2.4), "#dcd6f5", 32 if HD else 80, r=1.8, bayangan=False)        # isi depan lemah, keunguan
    if HD:
        G.kabut((0, -1.6, -0.05), (4.9, 8.0, 2.8), rapat=0.0045, warna="#fff0d8")
        KL.lampu_dekat(50, 70, warna_kunci="#ffd6a8", warna_tepi="#ffe2b8")
    else: KL.lampu_dekat(38, 0)
    for ob in list(bpy.data.objects):                     # tudung saji dan kursi kanan disingkirkan (Ibu berdiri di situ)
        if ob.name.startswith("tudung"): sembunyi(ob)
        if ob.name.startswith("kursi_kayu") and ob.location.x > 0.3: sembunyi(ob)
    nabel = KL.Tok(tokoh_nabel("seragam"), None, 0.3)      # narator: suaranya di luar gambar, mulutnya diam
    ibu = KL.Tok(tokoh_ibu(), "ibu", 1.7)
    bapak = KL.Tok(tokoh_bapak(), "bapak", 2.6)
    pn = BD.piring_nasi("nasi"); pn.location = (-0.2, 0.13, 0.77)
    pt = BD.piring_tempe("tempe"); pt.location = (-0.84, -0.32, 0.77)
    cg = BD.cangkir("cangkir"); CANGKIR_MEJA = (-0.80, 0.02, 0.77)
    rak, lubang, lebih = BD.rak_telur("rak")
    IBU_P = (0.93, -0.08); NABEL_P = (-0.2, 0.49); BAPAK_P = (-1.33, -0.2)
    IBU_KE_NABEL = yaw_ke(IBU_P, NABEL_P)
    for ob in bpy.data.objects:                           # kursi ikut mundur bersama yang duduk
        if ob.name == "kursi_kayu": ob.location.x = BAPAK_P[0]
        if ob.name == "kursi_kayu.002": ob.location.y = NABEL_P[1]

    def dasar_dapur(t, ibu_yaw=-62, ibu_ex="netral", n_telur=12, n_lebih=2, rak_di="tangan", ibu_kepala=(0, 0, 0)):
        """susunan dasar adegan: semua shot memanggil ini dulu, lalu mengubah yang perlu."""
        nabel.b.taruh(*NABEL_P, 0); duduk(nabel, 0.48, dict(lenganR=(34, 4), sikuR=70, lenganL=(18, 6), sikuL=52), t)
        bapak.b.taruh(*BAPAK_P, 90); duduk(bapak, 0.48, dict(lenganR=(30, 2), sikuR=62), t)
        ibu.b.taruh(*IBU_P, ibu_yaw); ibu.b.pose(pose(ibu, dict(lenganL=(48, 8), sikuL=58, lenganR=(48, 8), sikuR=58), t))
        ibu.ex = ibu_ex; nabel.ex = "netral"; bapak.ex = "netral"
        cg.location = CANGKIR_MEJA; cg.rotation_euler = (0, 0, R(200))
        if rak_di == "tangan":                            # rak dijepit dua tangan di tepi kiri-kanannya
            atur = lambda s_: ibu.b.pose(pose(ibu, dict(lenganL=(48, s_), sikuL=58, lenganR=(48, s_), sikuR=58), t, kepala=ibu_kepala))
            m = KL.jepit(ibu, atur, 0.30 + 0.05)
            rak.location = m - Vector((0, 0, 0.01)); rak.rotation_euler = (0, 0, R(ibu_yaw))
        else: rak.location = (0.42, -0.36, 0.77); rak.rotation_euler = (0, 0, R(-20))
        BD.isi_rak(lubang, lebih, n_telur, n_lebih)

    # 1. lebar: pagi, telur malah nambah dua (kartu judul)
    def a1(t, lt, k): dasar_dapur(t, ibu_ex="bingung", ibu_yaw=-40, ibu_kepala=(4, 0, -10 + 4 * math.sin(lt * 2.0)))
    KL.shot("1_lebar_dapur", lambda: kam((0.05, -2.7, 1.52), (0.32, 0.1, 1.06), lens=28, p1=(0.05, -2.55, 1.51), fokus=ibu.b.titik("wajah")), a1)

    # 2. sisipan rak: 12 telur + 2 di atasnya
    def a2(t, lt, k): dasar_dapur(t, ibu_ex="bingung", ibu_yaw=-40)
    def c2():
        o = rak.matrix_world.translation.copy(); d = hadap(-40)
        return kam(o + d * 0.80 + Vector((0, 0, 0.62)), o + Vector((0, 0, 0.04)), lens=44, p1=o + d * 0.66 + Vector((0, 0, 0.52)), fokus=o)
    KL.shot("2_sisip_rak", c2, a2)

    # 3. Ibu makin pusing: tangan di dahi, kepala menggeleng
    def a3(t, lt, k):
        dasar_dapur(t, ibu_yaw=IBU_KE_NABEL, ibu_ex="bingung", rak_di="meja")
        ibu.b.pose(pose(ibu, dict(lenganR=(128, 26), sikuR=118, lenganL=(-6, 34), sikuL=72), t, kepala=(8, 0, 9 * math.sin(lt * 4.0))))
    KL.shot("3_dekat_ibu_pusing", lambda: dekat(ibu, hadap(IBU_KE_NABEL, -30), lens=58, dorong=0.06), a3)

    # 4. Ibu curiga: rak disodorkan ke arah Nabel ("Ini telur siapa?"), lensa menghentak
    def a4(t, lt, k): dasar_dapur(t, ibu_yaw=IBU_KE_NABEL, ibu_ex="marah")
    KL.shot("4_ibu_curiga", lambda: dekat(ibu, hadap(IBU_KE_NABEL, -40), jarak=2.6, lens=50, dz=-0.16, hentak=0.25, dorong=0.06), a4)

    # 5. Bapak pura-pura minum teh: cangkir di bibir
    def a5(t, lt, k):
        dasar_dapur(t, rak_di="meja"); bapak.ex = dict(mata="setengah", alis=(-6, 0.006), mulut="kecil")
        duduk(bapak, 0.48, dict(lenganR=(70, -26), sikuR=118), t, napas=0.5, kepala=(-6, 0, 0))
        KL.lengan_ke_mulut(bapak, "R"); KL.di_atas_tangan(cg, bapak, "R", dz=-0.035); cg.rotation_euler = (0, R(-32), R(180))
    KL.shot("5_bapak_teh", lambda: kam((0.67, -0.62, 1.38), (-1.12, -0.2, 1.10), lens=36, p1=(0.47, -0.58, 1.35), fokus=bapak.b.titik("wajah")), a5)

    # 6. sisipan: gelasnya kosong (dilihat dari atas, Bapak di belakang kabur)
    def a6(t, lt, k): dasar_dapur(t, rak_di="meja"); bapak.ex = "gugup"
    def c6():
        o = Vector(CANGKIR_MEJA) + Vector((0, 0, 0.05))
        return kam(o + Vector((0.20, -0.16, 0.40)), o, lens=50, p1=o + Vector((0.16, -0.13, 0.33)), fokus=o - Vector((0, 0, 0.03)))
    KL.shot("6_sisip_gelas", c6, a6)

    # 7. Bapak gugup: "Mungkin... ayamnya nyasar?"
    def a7(t, lt, k):
        dasar_dapur(t, rak_di="meja"); bapak.ex = "gugup"
        duduk(bapak, 0.48, dict(lenganR=(40, 22), sikuR=64, lenganL=(32, 14), sikuL=52), t, napas=1.4, kepala=(0, 7 * math.sin(lt * 2.2), 4))
    KL.shot("7_dekat_bapak", lambda: dekat(bapak, hadap(90, -12), lens=57, dorong=0.08), a7)

    # 8. Nabel datar: "Kita nggak punya ayam."
    def a8(t, lt, k): dasar_dapur(t, rak_di="meja"); nabel.ex = "sinis"; bapak.ex = "gugup"
    KL.shot("8_dekat_nabel", lambda: dekat(nabel, hadap(0, 24), lens=57, dorong=0.07), a8)

# ================================================================== ADEGAN RONDA (malam)
elif KL.ADEGAN == "ronda":
    KL.lampu_dekat(34, 90, warna_kunci="#ffc58a")
    KL.sc.view_settings.exposure = 1.1
    D.langit("#33406a", "#141b38", kuat=0.75, putih=0.12)
    K.ronda((0, 0, 0), c, ct)
    bulan = D.matahari(kuat=1.25 if HD else 0.9, warna="#8ea6ff", sudut=1.5 if HD else 6.0); K.arah(bulan, (-0.35, -0.7, -0.5))
    if HD:
        try: bulan.data.shadow_maximum_resolution = 0.002
        except Exception: pass
    G.kabut((1.0, 1.0, -0.1), (16, 18, 7), rapat=0.014, warna="#7f95c8")
    TIANG = (-2.2, -1.0)
    K.tiang_listrik((TIANG[0], TIANG[1], 0), c)
    if HD: D.lampu("lampu_tiang", (TIANG[0] + 0.3, TIANG[1] - 0.25, 3.3), "#ffd39a", 95, r=0.1, bayangan=True)
    kakek = KL.Tok(B.Boneka("kakek", kulit="#a97447", rambut="pendek", warna_rambut="#9a958f", tutup="peci", warna_tutup="#2b2726", pita_peci="#8f6238",
                            panel_peci="#b89268", busana="jaket", baju="#7a5a3e", celana="#4b4f57", kumis="#c9c4bc", coll=ct, seed=41), "kakek", 0.9)
    nabel = KL.Tok(tokoh_nabel("kaos"), None, 0.3)
    bapak = KL.Tok(tokoh_bapak(), "bapak", 2.6)
    ibu = KL.Tok(tokoh_ibu(), "ibu", 1.7)
    # peci Kakek bisa diangkat; dua telur di kepalanya (hanya tampak waktu peci diangkat)
    bpy.context.view_layer.update()
    _pc, _pita = bpy.data.objects["kakek_peci"], bpy.data.objects["kakek_peci_pita"]
    _mw = _pita.matrix_world.copy(); _pita.parent = _pc; _pita.matrix_world = _mw          # pita ikut peci
    PECI0 = (_pc.location.copy(), _pc.rotation_euler.copy())
    _kp = _pc.parent; _inv = _kp.matrix_world.inverted()
    _zt = max((_inv @ (o_.matrix_world @ Vector(v))).z for o_ in _kp.children_recursive
              if o_.type == "MESH" and "peci" not in o_.name for v in o_.bound_box)          # puncak kepala (di bawah peci)
    TELUR_PECI = [BD.telur("telur_peci", Vector((dx, PECI0[0].y, _zt + 0.040)), induk=_kp, r=0.036) for dx in (-0.044, 0.044)]
    # dapur darurat di bale: kompor, wajan, dadar (hanya di akhir)
    _ada = set(bpy.data.objects.keys())
    K.kompor((4.50, 0.45, 0.58), c, wajan=False)
    KOMPOR = [bpy.data.objects[n_] for n_ in set(bpy.data.objects.keys()) - _ada]
    wj = BD.wajan("wajan"); BD.dadar("dadar_wajan", r=0.10, induk=wj, loc=(0, 0, 0.012))
    pd_k = BD.piring_dadar("dadar_kakek"); pd_b = BD.piring_dadar("dadar_bapak"); ptp = BD.piring_tempe("tempe_nabel")
    rak, lubang, lebih = BD.rak_telur("rak")
    KAKEK_P = (3.2, 0.7); NABEL_POS = (1.95, -0.55)
    KAKEK_DUDUK = dict(lenganL=(20, 8), sikuL=44, lenganR=(20, 8), sikuR=44)
    IBU_R = (1.45, 0.05)
    PAPAN = [o_ for o_ in bpy.data.objects if o_.name.startswith("papan_pos")]

    def angkat_peci(s):
        """s = 0 (di kepala) .. 1 (terangkat, miring ke belakang)."""
        l0, r0 = PECI0
        _pc.location = l0 + Vector((0, 0.04 * s, 0.24 * s)); _pc.rotation_euler = (r0.x - R(30) * s, r0.y, r0.z)
        for e_ in TELUR_PECI: sembunyi(e_, s < 0.35)

    def dasar_ronda(t, nabel_di="pos", bapak_di=None, ibu_di=None):
        for o_ in [wj, pd_k, pd_b, ptp, rak] + KOMPOR: sembunyi(o_)
        for o_ in PAPAN: sembunyi(o_, False)
        angkat_peci(0.0)
        kakek.b.taruh(*KAKEK_P, 0); duduk(kakek, 0.58, KAKEK_DUDUK, t); kakek.ex = "ngantuk"
        if nabel_di == "pos": nabel.b.taruh(*NABEL_POS, yaw_ke(NABEL_POS, KAKEK_P)); nabel.b.pose(pose(nabel, "santai", t))
        elif nabel_di == "bale": nabel.b.taruh(2.55, 0.72, 0); duduk(nabel, 0.58, dict(lenganR=(20, 6), sikuR=40, lenganL=(20, 6), sikuL=40), t)
        nabel.ex = "netral"; bapak.ex = "netral"; ibu.ex = "netral"
        if bapak_di is None: bapak.b.taruh(0, 40, 0)          # tokoh yang belum muncul diparkir jauh di luar gambar
        if ibu_di is None: ibu.b.taruh(2, 40, 0)

    # 9. lebar malam: Nabel balik ke pos ronda
    def a9(t, lt, k):
        dasar_ronda(t)
        a, b_ = Vector((0.55, -3.3)), Vector(NABEL_POS); kk = min(1.0, lt / 2.4)
        if kk < 1.0:
            p = a.lerp(b_, ease(kk) * 0.3 + kk * 0.7); nabel.b.taruh(p.x, p.y, yaw_ke(a, b_)); nabel.b.pose(KL.jalan_pose(lt, kuat=20))
        kakek.ex = "senyum" if lt > 1.6 else "ngantuk"
    KL.shot("9_lebar_ronda", lambda: kam((0.2, -4.6, 1.42), (2.9, 0.6, 1.0), lens=25, p1=(0.45, -4.1, 1.38), fokus=kakek.b.titik("wajah")), a9)

    # 10. Kakek mengaku: "Itu dari Kakek. Uang muka."
    def a10(t, lt, k):
        dasar_ronda(t); kakek.ex = "senyum"; duduk(kakek, 0.58, dict(lenganL=(20, 8), sikuL=44, lenganR=(40, 10), sikuR=70), t)
    KL.shot("10_dekat_kakek", lambda: dekat(kakek, hadap(0, -8), lens=57, dorong=0.08), a10)

    # 11. dari balik bahu Nabel: "Dadar kan butuh dua telur." (tiang pos memisah dua tokoh kalau dari depan)
    def a11(t, lt, k):
        dasar_ronda(t); kakek.ex = "senang"; nabel.ex = "bingung"; duduk(kakek, 0.58, dict(lenganL=(20, 8), sikuL=44, lenganR=(62, 12), sikuR=50), t)
    KL.shot("11_kakek_nabel", lambda: kam((1.62, -1.78, 1.36), (3.07, 0.73, 1.0), lens=38, p1=(1.68, -1.68, 1.35), fokus=kakek.b.titik("wajah")), a11)

    # 12. Kakek mengangkat peci: dua telur lagi di kepalanya
    T_ANGKAT = kata("07_nabel", "peci") - 0.75
    def a12(t, lt, k):
        dasar_ronda(t); kakek.ex = "senang"
        s = ease(max(0.0, min(1.0, (t - T_ANGKAT) / 0.4)))
        duduk(kakek, 0.58, dict(lenganL=(20, 8), sikuL=44, lenganR=(20 + 128 * s, 8 + 10 * s), sikuR=44 + 16 * s), t)
        angkat_peci(s)
        for o_ in PAPAN: sembunyi(o_)            # papan nama pos menutupi peci yang terangkat
    KL.shot("12_dekat_kakek_peci", lambda: dekat(kakek, hadap(0, -14), jarak=2.6, lens=55, dz=0.06, naik=0.32, dorong=0.06), a12)

    # 13. Kakek berbisik: "Buat lusa. Telur balado."
    def a13(t, lt, k):
        dasar_ronda(t); kakek.ex = dict(mata="setengah", alis=(-10, 0.012), mulut="senyum")
        duduk(kakek, 0.58, dict(lenganL=(20, 8), sikuL=44, lenganR=(52, 12), sikuR=118, badan=(12, 0)), t)
    KL.shot("13_dekat_kakek_bisik", lambda: dekat(kakek, hadap(0, 18), lens=57, dorong=0.1), a13)

    # 14-15. Bapak datang membawa wajan; Ibu menyusul dari belakangnya
    JALAN_A, JALAN_B = Vector((0.55, 5.2)), Vector((0.85, 1.7))
    T_JALAN = KL.JADWAL["14_lebar_bapak_datang"][0]; T_IBU = kata("09_nabel", "ibu")

    def rombongan(t, kam_pos):
        lt = t - T_JALAN; kk = min(1.0, lt / 5.6)
        p = JALAN_A.lerp(JALAN_B, kk); arah = yaw_ke(JALAN_A, JALAN_B)
        bapak.b.taruh(p.x, p.y, arah)
        bapak.b.pose(KL.jalan_pose(lt, kuat=12, langkah=1.5, lengan=0, lenganR=(34, 14), sikuR=60, lenganL=(-8 * math.sin(lt * 9.4), 6)))
        sembunyi(wj, False); KL.di_atas_tangan(wj, bapak, "R", dz=-0.02); wj.rotation_euler = (0, 0, R(arah + 90))
        u = (Vector((p.x, p.y)) - Vector((kam_pos[0], kam_pos[1]))).normalized(); kanan = Vector((u.y, -u.x))
        s = ease(max(0.0, min(1.0, (t - (T_IBU - 0.55)) / 0.5)))          # Ibu melangkah keluar dari balik Bapak
        q = Vector((p.x, p.y)) + u * 0.75 - kanan * 0.62 * s
        ibu.b.taruh(q.x, q.y, arah)
        atur = lambda s_: ibu.b.pose(dict(KL.jalan_pose(lt + 0.3, kuat=12, langkah=1.5, lengan=0), lenganL=(48, s_), sikuL=58, lenganR=(48, s_), sikuR=58))
        sembunyi(rak, False); m = KL.jepit(ibu, atur, 0.35); rak.location = m - Vector((0, 0, 0.01)); rak.rotation_euler = (0, 0, R(arah))
        BD.isi_rak(lubang, lebih, 12, 0)

    K14 = ((2.6, -2.6, 1.6), (0.7, 3.2, 1.0))
    def a14(t, lt, k):
        dasar_ronda(t, nabel_di="bale", bapak_di="jalan", ibu_di="jalan"); kakek.ex = "senyum"; rombongan(t, K14[0])
    KL.shot("14_lebar_bapak_datang", lambda: kam(K14[0], K14[1], lens=30, p1=(2.5, -2.35, 1.56), fokus=bapak.b.titik("wajah")), a14)

    K15 = (1.55, -0.65, 1.22)
    def a15(t, lt, k):
        dasar_ronda(t, nabel_di="bale", bapak_di="jalan", ibu_di="jalan"); bapak.ex = "kaget" if t > T_IBU - 0.2 else "senyum"; ibu.ex = "marah"
        rombongan(t, K15)
    KL.shot("15_ibu_muncul", lambda: kam(K15, (0.70, 3.5, 1.30), lens=40, p1=(1.5, -0.45, 1.21), t1=(0.85, 1.85, 1.25), fokus=bapak.b.titik("wajah")), a15)

    # 16. Ibu tegas: "Mulai sekarang, masaknya rame-rame di sini."
    def a16(t, lt, k):
        dasar_ronda(t, nabel_di="bale", bapak_di="jalan", ibu_di="pos"); ibu.ex = "marah" if t < kata("10_ibu", "rame-rame") else "senyum"
        bapak.b.taruh(0.75, 1.0, yaw_ke((0.75, 1.0), KAKEK_P)); bapak.b.pose(pose(bapak, "santai", t)); bapak.ex = "gugup"
        yw = yaw_ke(IBU_R, KAKEK_P); ibu.b.taruh(*IBU_R, yw)
        atur = lambda s_: ibu.b.pose(pose(ibu, dict(lenganL=(48, s_), sikuL=58, lenganR=(48, s_), sikuR=58), t))
        sembunyi(rak, False); m = KL.jepit(ibu, atur, 0.35); rak.location = m - Vector((0, 0, 0.01)); rak.rotation_euler = (0, 0, R(yw))
        BD.isi_rak(lubang, lebih, 12, 0)
    KL.shot("16_dekat_ibu_tegas", lambda: dekat(ibu, hadap(yaw_ke(IBU_R, KAKEK_P), -35), lens=56, dz=-0.06, dorong=0.07), a16)

    # 17-18. warung dadar di pos ronda; Nabel tetap makan tempe
    def warung(t):
        dasar_ronda(t, nabel_di="bale", bapak_di="bale", ibu_di="kompor")
        for o_ in KOMPOR + [wj]: sembunyi(o_, False)
        wj.location = (4.34, 0.45, 0.695); wj.rotation_euler = (0, 0, R(-25))
        ibu.b.taruh(5.08, 0.32, -70); ibu.b.pose(pose(ibu, dict(lenganR=(52, 10), sikuR=40, lenganL=(30, 8), sikuL=60), t)); ibu.ex = "senyum"
        kakek.b.taruh(3.90, 0.72, -10); kakek.ex = "senang"; kakek.mulut = "o" if math.sin(t * 11) > 0.2 else "kecil"     # mengunyah
        sembunyi(pd_k, False)
        KL.pegang_dua(kakek, pd_k, lambda s_: duduk(kakek, 0.58, dict(lenganL=(42, s_), sikuL=54, lenganR=(42, s_), sikuR=54), t, kepala=(6 + 2 * math.sin(t * 5.5), 0, 0)))
        bapak.b.taruh(3.30, 0.78, 0); bapak.ex = "senang"
        sembunyi(pd_b, False); KL.pegang_dua(bapak, pd_b, lambda s_: duduk(bapak, 0.58, dict(lenganL=(44, s_), sikuL=58, lenganR=(44, s_), sikuR=58), t))
        nabel.b.taruh(2.72, 0.72, 8)
        sembunyi(ptp, False); KL.pegang_dua(nabel, ptp, lambda s_: duduk(nabel, 0.58, dict(lenganL=(42, s_), sikuL=54, lenganR=(42, s_), sikuR=54), t))

    def a17(t, lt, k): warung(t); nabel.ex = "netral"
    # kamera menggeser dari Ibu di kompor ke kiri: Kakek, Bapak, sampai Nabel (barisan terlalu lebar untuk satu bingkai tegak).
    # Geser cepat (±29 px/frame): pakai motion blur sungguhan, kalau tidak tepi dan ubin tampak patah-patah.
    KL.shot("17_lebar_warung", lambda: kam((5.08, -1.75, 1.30), (5.0, 0.6, 1.0), lens=30, p1=(3.02, -1.75, 1.30), t1=(3.02, 0.6, 1.0),
                                           fokus=kakek.b.titik("wajah")), a17)
    KL.blur("17_lebar_warung")

    def a18(t, lt, k): warung(t); nabel.ex = "sinis" if t < kata("11_nabel", "alergi") else "sedih"
    KL.shot("18_dekat_nabel_tempe", lambda: dekat(nabel, hadap(8, 22), lens=57, dz=-0.10, dorong=0.07), a18)

KL.jalankan()
