
import csv
import json
import re
import time
from pathlib import Path
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

# ==========================================
# TSUMUGI 店頭税込価格 一括更新
# ==========================================

BASE = "https://shop.gohuku.co.jp"
LIST_URL = BASE + "/search/furisodes"

ROOT = Path(__file__).resolve().parent

INPUT = ROOT / "products.json"
OUTPUT = ROOT / "products_updated.json"
REPORT = ROOT / "price_check.csv"
UNMATCHED = ROOT / "unmatched.csv"

# サイトの表示件数が変わった場合に備えて
# 最大200ページまで確認する
MAX_PAGES = 200

# サイトへのアクセス間隔
DELAY = 0.5

session = requests.Session()
session.headers.update({
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X) "
        "AppleWebKit/537.36 Chrome/120 Safari/537.36"
    )
})


def fetch(url, params=None):
    """失敗した通信は最大3回試す"""
    last_error = None

    for attempt in range(3):
        try:
            response = session.get(
                url,
                params=params,
                timeout=30
            )
            response.raise_for_status()
            response.encoding = response.apparent_encoding
            return BeautifulSoup(
                response.text,
                "html.parser"
            )
        except requests.RequestException as error:
            last_error = error
            time.sleep(2 * (attempt + 1))

    raise RuntimeError(str(last_error))


def extract_card_links(soup):
    """
    商品一覧から商品番号とURLを取得する。
    URL末尾の数字は商品番号として使わない。
    """
    results = {}

    for a in soup.find_all("a", href=True):
        url = urljoin(BASE, a["href"])

        if not url.startswith(BASE + "/item/furisode/"):
            continue

        # まずリンク自体の文字列を調べる
        text = a.get_text(" ", strip=True)

        match = re.search(
            r"商品番号\s*[:：]?\s*(\d+)",
            text
        )

        # 見つからない場合は商品カードの親要素を調べる
        if not match:
            parent = a.parent

            for _ in range(3):
                if parent is None:
                    break

                parent_text = parent.get_text(
                    " ", strip=True
                )

                ids = set(re.findall(
                    r"商品番号\s*[:：]?\s*(\d+)",
                    parent_text
                ))

                if len(ids) == 1:
                    match = re.search(
                        r"商品番号\s*[:：]?\s*(\d+)",
                        parent_text
                    )
                    break

                if len(ids) > 1:
                    break

                parent = parent.parent

        if match:
            product_id = match.group(1)

            # 同一番号で違うURLが現れたら不採用
            if product_id in results:
                if results[product_id] != url:
                    results[product_id] = None
            else:
                results[product_id] = url

    return {
        pid: url
        for pid, url in results.items()
        if url is not None
    }


def extract_prices(soup, expected_id):
    """詳細ページから税込の店舗価格を取得"""
    text = soup.get_text(" ", strip=True)

    id_matches = re.findall(
        r"商品番号\s*[:：]\s*(\d+)",
        text
    )

    if len(set(id_matches)) != 1:
        raise ValueError("商品番号が特定できません")

    actual_id = id_matches[0]

    if actual_id != expected_id:
        raise ValueError(
            f"商品番号不一致: {actual_id}"
        )

    on_match = re.search(
        r"成人式振袖の一式レンタル料金"
        r"(.*?)"
        r"振袖のオフシーズン一式レンタル料金",
        text,
        re.S
    )

    off_match = re.search(
        r"振袖のオフシーズン一式レンタル料金"
        r"(.*?)"
        r"振袖のレンタル予約状況",
        text,
        re.S
    )

    if not on_match or not off_match:
        raise ValueError("料金欄が見つかりません")

    def get_store_price(section):
        values = re.findall(
            r"店舗価格\s*[\|:：]?\s*"
            r"([\d,]+)\s*円",
            section
        )

        if len(values) != 1:
            raise ValueError(
                "店舗価格を一意に取得できません"
            )

        return int(values[0].replace(",", ""))

    on_price = get_store_price(on_match.group(1))
    off_price = get_store_price(off_match.group(1))

    if on_price <= 0 or off_price <= 0:
        raise ValueError("価格が不正です")

    return on_price, off_price


# ==========================================
# 1. 元の商品データ読み込み
# ==========================================

products = json.loads(
    INPUT.read_text(encoding="utf-8")
)

wanted = {str(p["id"]) for p in products}

if len(wanted) != len(products):
    raise ValueError("JSONの商品番号に重複があります")

found_urls = {}
conflicts = set()

print("=" * 45)
print("TSUMUGI 店頭税込価格 一括更新")
print("=" * 45)
print("登録商品数:", len(products))
print("元のJSONは変更しません")
print()


# ==========================================
# 2. 商品一覧を全ページ巡回
# ==========================================

print("商品一覧を確認します")
print()

seen_pages = set()
scan_completed = False

for page_number in range(1, MAX_PAGES + 1):

    try:
        params = (
            None if page_number == 1
            else {"page": page_number}
        )

        soup = fetch(LIST_URL, params=params)

        page_links = extract_card_links(soup)

        # ページ内の全商品URLから重複ページを検出
        signature = tuple(sorted({
            urljoin(BASE, a["href"])
            for a in soup.find_all("a", href=True)
            if "/item/furisode/" in a["href"]
        }))

        if not signature:
            print("商品が表示されなくなりました")
            scan_completed = True
            break

        if signature in seen_pages:
            print("同じ一覧ページを検出して終了")
            scan_completed = True
            break

        seen_pages.add(signature)

        # 商品番号が判明した対象商品だけ保存
        for pid, url in page_links.items():
            if pid not in wanted:
                continue

            if pid in found_urls and found_urls[pid] != url:
                conflicts.add(pid)
                found_urls.pop(pid, None)
            elif pid not in conflicts:
                found_urls[pid] = url

        print(
            f"ページ {page_number}："
            f"対象 {len(found_urls)}/{len(products)} 着"
        )

        if len(found_urls) == len(products):
            print("対象商品をすべて発見しました")
            scan_completed = True
            break

        time.sleep(DELAY)

    except Exception as error:
        print("一覧取得エラー:", error)
        print("ここで一覧の巡回を中断します")
        break

print()
print("商品一覧の確認終了")
print("発見数:", len(found_urls))
print()


# ==========================================
# 3. 商品詳細から2種類の店頭価格を取得
# ==========================================

updated = []
report = []
unmatched = []

print("対象商品の店頭価格を確認します")
print()

for index, product in enumerate(products, start=1):

    item = product.copy()
    pid = str(product["id"])
    url = found_urls.get(pid)

    if pid in conflicts:
        unmatched.append([
            pid, product["name"],
            "商品番号に複数のURLが対応"
        ])
        updated.append(item)
        continue

    if not url:
        unmatched.append([
            pid, product["name"],
            "商品一覧で未発見"
        ])
        updated.append(item)
        continue

    try:
        soup = fetch(url)

        on_price, off_price = extract_prices(
            soup, pid
        )

        old_on = product["price"]
        old_off = product["offSeasonPrice"]

        # 価格だけ変更
        item["price"] = on_price
        item["offSeasonPrice"] = off_price

        report.append([
            pid,
            product["name"],
            old_on,
            on_price,
            old_off,
            off_price,
            url
        ])

        print(
            f"{index}/{len(products)} "
            f"No.{pid} OK "
            f"成人式 {on_price:,}円 / "
            f"オフ {off_price:,}円"
        )

    except Exception as error:
        unmatched.append([
            pid, product["name"], str(error)
        ])
        print(
            f"No.{pid} 要確認: {error}"
        )

    updated.append(item)
    time.sleep(DELAY)


# ==========================================
# 4. 元の商品情報が変わっていないか検証
# ==========================================

if len(updated) != len(products):
    raise ValueError("商品数が一致しません")

for old, new in zip(products, updated):
    for key in old:
        if key in ("price", "offSeasonPrice"):
            continue

        if old[key] != new[key]:
            raise ValueError(
                f"No.{old['id']} の商品情報が変わっています"
            )


# ==========================================
# 5. 3つのファイルを出力
# ==========================================

OUTPUT.write_text(
    json.dumps(
        updated,
        ensure_ascii=False,
        indent=2
    ) + "\n",
    encoding="utf-8"
)

with REPORT.open(
    "w",
    encoding="utf-8-sig",
    newline=""
) as f:
    writer = csv.writer(f)
    writer.writerow([
        "商品No",
        "商品名",
        "旧成人式価格",
        "新成人式店頭税込価格",
        "旧オフシーズン価格",
        "新オフシーズン店頭税込価格",
        "商品URL"
    ])
    writer.writerows(report)

with UNMATCHED.open(
    "w",
    encoding="utf-8-sig",
    newline=""
) as f:
    writer = csv.writer(f)
    writer.writerow([
        "商品No",
        "商品名",
        "確認できなかった理由"
    ])
    writer.writerows(unmatched)


# ==========================================
# 6. 結果表示
# ==========================================

print()
print("=" * 45)
print("抽出結果")
print("=" * 45)

print("登録商品数:", len(products))
print("価格更新成功:", len(report))
print("要確認:", len(unmatched))

if not scan_completed:
    print("注意：一覧の巡回が途中で終了しました")

print()
print("出力ファイル")
print("products_updated.json")
print("price_check.csv")
print("unmatched.csv")

print()
print("元のproducts.jsonは変更していません")

if unmatched:
    print("未確認の商品があります")
    print("HPにはまだ反映しないでください")
else:
    print("全商品を取得できました")
    print("価格比較CSVも確認してください")
