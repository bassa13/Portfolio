import json, sys, time
def L(en, fr, ar): return {"en": en, "fr": fr, "ar": ar}
ROW = {
 "id": "b1c5f4e1-07b1-4b9e-b1f8-d7587f713c8a",
 "title": L("Juby Club Tournament – Laâyoune","Tournoi Juby Club – Laâyoune","بطولة جوبي كلوب – العيون"),
 "description": L("Single-elimination tournament held at Juby Club Laâyoune.","Tournoi à élimination directe organisé à Juby Club Laâyoune.","بطولة بنظام خروج المغلوب أقيمت في جوبي كلوب العيون."),
 "category": {}, "location": L("Laâyoune","Laâyoune","العيون"),
 "phase": "past", "start_date": "2026-12-11", "end_date": "2026-12-13", "participants": 147,
 "winners": L("1st: Ahmed El Garh\n2nd: Errabbani Mouradi\n3rd: Adghar Boujamaa, Mohamed Bay",
              "1er : Ahmed El Garh\n2e : Errabbani Mouradi\n3e : Adghar Boujamaa, Mohamed Bay",
              "المركز الأول: Ahmed El Garh\nالمركز الثاني: Errabbani Mouradi\nالمركز الثالث: Adghar Boujamaa, Mohamed Bay"),
 "results": L("Final: Ahmed El Garh 11 – 4 Errabbani Mouradi","Finale : Ahmed El Garh 11 – 4 Errabbani Mouradi","النهائي: Ahmed El Garh 11 – 4 Errabbani Mouradi"),
 "gallery": [], "poster_url": None, "status": "published",
 "source_url": "https://rackndish.com/share/event/b1c5f4e1-07b1-4b9e-b1f8-d7587f713c8a#event/b1c5f4e1-07b1-4b9e-b1f8-d7587f713c8a/list",
}
for path in sys.argv[1:]:
    db = json.load(open(path))
    if any(t["id"] == ROW["id"] for t in db["tournaments"]): continue
    branch = next(b for b in db["branches"] if "Laayoune" in b["name"]["en"])
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    db["tournaments"].append({**ROW, "branch_id": branch["id"], "position": 1 + max(t["position"] for t in db["tournaments"]), "created_at": now, "updated_at": now})
    json.dump(db, open(path, "w"), ensure_ascii=False, indent=1)
    print("added to", path)
