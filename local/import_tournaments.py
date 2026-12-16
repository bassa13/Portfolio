import json, os, shutil, sys, uuid, time
T = "https://cuescore.com/tournament/"
def L(en, fr, ar): return {"en": en, "fr": fr, "ar": ar}
def W(a, b, c): return L(f"1st: {a}\n2nd: {b}\n3rd: {c}", f"1er : {a}\n2e : {b}\n3e : {c}", f"المركز الأول: {a}\nالمركز الثاني: {b}\nالمركز الثالث: {c}")
DATA = [
 ("Ramadan League", L("Juby Club Ramadan League","Ligue du Ramadan Juby Club","دوري رمضان جوبي كلوب"), "2026-02-19","2026-02-28",37,"Juby+club+Ramadan+League/76976881",
  W("Ali Chamghouri","Aziz Marak","Mohamed Fadel El Bousaidi, Amine Lamhadan")),
 ("WEQ", L("WEQ Sahara Region – Juby Club","WEQ Région Sahara – Juby Club","إقصائيات WEQ جهة الصحراء – جوبي كلوب"), "2026-02-07","2026-02-08",43,"WEQ+-+SAHARA+REGION+-+JUBY+CLUB/76011910",
  W("Said Idihya","Mohsine Oukssis","Mounir Jamlane, Marouane Afal")),
 ("Region 8.3", L("UPA Region 8.3 – Juby Club","UPA Région 8.3 – Juby Club","UPA الجهة 8.3 – جوبي كلوب"), "2025-07-26","2025-07-26",38,"UPA+-+Region+8.3+-+Juby+Club/64231144",
  W("Achraf Joumane","Errabani Mouradi","Abdessadek Bougrin, Mohamed Bai")),
]
for path in sys.argv[1:]:
    if not os.path.exists(path): continue
    db = json.load(open(path))
    if "local-data" in path: shutil.copy(path, path + f".backup-{int(time.time())}")
    branch = next(b for b in db["branches"] if "Tarfaya" in b["name"]["en"])
    for key, title, start, end, n, slug, winners in DATA:
        row = next((t for t in db["tournaments"] if key in t["title"].get("en", "")), None)
        if row is None:
            now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            row = {"id": str(uuid.uuid4()), "title": title, "description": {}, "category": {}, "location": {}, "results": {}, "winners": {},
                   "gallery": [], "poster_url": None, "created_at": now, "updated_at": now, "position": 1 + max([t["position"] for t in db["tournaments"]] or [0])}
            db["tournaments"].append(row)
        row.update(phase="past", branch_id=branch["id"], start_date=start, end_date=end, participants=n, source_url=T + slug, status="published",
                   category=L("International Rules","Règles internationales","القواعد الدولية"), location=L("Tarfaya","Tarfaya","طرفاية"))
        if not any((row.get("winners") or {}).values()): row["winners"] = winners
    json.dump(db, open(path, "w"), ensure_ascii=False, indent=1)
    print(path, [(t["title"]["en"], t["status"]) for t in db["tournaments"]])
