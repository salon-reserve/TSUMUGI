import json
import csv

# JSONファイルの場所
json_file = "/Users/user/Downloads/all_furisodes.json"

# 読み込み
with open(json_file, "r", encoding="utf-8") as f:
    data = json.load(f)["data"]

# CSVを書き出し
with open("/Users/user/Downloads/furisode_list.csv", "w", newline="", encoding="utf-8-sig") as f:
    writer = csv.writer(f)
    writer.writerow(["商品ID", "商品名", "成人式料金", "オフシーズン料金"])

    for item in data:
        on = ""
        off = ""

        for p in item.get("prices", []):
            name = p.get("price_type", {}).get("name", "")

            if name == "ネットオンシーズンレンタル価格":
                on = p.get("price", "")

            if name == "ネットオフシーズンレンタル価格":
                off = p.get("price", "")

        writer.writerow([
            item.get("product_number", ""),
            item.get("name", ""),
            on,
            off
        ])

print("完成しました！")