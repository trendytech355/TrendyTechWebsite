#!/usr/bin/env python3
"""Post the day's Quran Kareem items to Instagram with Instagram's own API.

  python3 ig_post.py check              token works? what is on the account today? what would be posted?
  python3 ig_post.py post               post whatever of today's list is not on the account yet
  python3 ig_post.py post --dry-run     the same, without posting
  options: --date YYYY-MM-DD (default: today in Qatar), --slot morning|evening|auto

The access token is read from the environment variable IG_ACCESS_TOKEN and is never printed.
The list of what goes out on which day is schedule.json, next to this file.

Safe to run again: before each post the script reads the account and skips what is already there
today, so a second run posts only what is missing. A post counts as there when one of today's posts
has the same caption and kind; if Instagram does not return captions, the script counts today's
posts of each kind instead (the 2nd reel of the day is there when the account shows 2 videos today).
If Instagram does not let the script read stories, stories go out only in a run that itself posted
one of the morning's three feed posts.
Standard library only.
"""
import argparse, datetime, json, os, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request

API = 'https://graph.facebook.com/v27.0'   # token from the app dashboard: Instagram > API setup with Unified login
ACCOUNT = 'app.qurankareem'
QATAR = datetime.timezone(datetime.timedelta(hours=3))
HERE = pathlib.Path(__file__).resolve().parent
# "auto" posts a list only once its hour has come (Qatar time), so a run that starts early or
# arrives late from the day before posts nothing ahead of time. --date or an explicit --slot skips this.
MORNING_FROM = (10, 0)          # reel row and stories
EVENING_FROM = (20, 0)          # tip row


def due_slots(now):
    t = (now.hour, now.minute)
    return [s for s, start in (('morning', MORNING_FROM), ('evening', EVENING_FROM)) if t >= start]
PAUSE_BETWEEN_POSTS = 20        # seconds, so the posts land on the grid in order
CONTAINER_TIMEOUT = 600         # seconds to wait for Instagram to process one upload


class ApiError(Exception):
    pass


def call(method, path, params=None):
    """One API call. The token goes in the Authorization header, never in the address."""
    token = os.environ.get('IG_ACCESS_TOKEN', '').strip()
    if not token:
        raise ApiError('IG_ACCESS_TOKEN is not set')
    url = path if path.startswith('https://') else f'{API}/{path.lstrip("/")}'
    data = None
    if method == 'GET':
        if params:
            url += ('&' if '?' in url else '?') + urllib.parse.urlencode(params)
    else:
        data = urllib.parse.urlencode(params or {}).encode()
    req = urllib.request.Request(url, data=data, method=method, headers={'Authorization': f'Bearer {token}'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8', 'replace')
        try:
            err = json.loads(body).get('error', {})
            msg = f"{err.get('message')} (type {err.get('type')}, code {err.get('code')}, subcode {err.get('error_subcode')})"
        except Exception:
            msg = body[:300]
        raise ApiError(f'{method} {path.split("?")[0]} -> HTTP {e.code}: {msg}'.replace(token, '***'))
    except urllib.error.URLError as e:
        raise ApiError(f'{method} {path.split("?")[0]} -> {e.reason}')


def norm(s):
    return re.sub(r'\s+', ' ', s or '').strip()


def qatar_day(ts):
    """'2026-12-12T07:00:11+0000' -> '2026-12-12' in Qatar time."""
    t = datetime.datetime.strptime(ts.replace('Z', '+0000'), '%Y-%m-%dT%H:%M:%S%z')
    return t.astimezone(QATAR).date().isoformat()


def on_account(uid, day):
    """What the account already shows for that day: feed posts/reels, and the number of stories
    (None when stories cannot be read)."""
    try:
        r = call('GET', f'{uid}/media', {'fields': 'id,caption,media_type,media_product_type,timestamp', 'limit': 50})
    except ApiError:
        r = call('GET', f'{uid}/media', {'fields': 'id,media_type,timestamp', 'limit': 50})
    feed = [m for m in r.get('data', []) if qatar_day(m['timestamp']) == day and m.get('media_product_type') != 'STORY']
    try:
        r = call('GET', f'{uid}/stories', {'fields': 'id,media_type,timestamp', 'limit': 50})
        stories = sum(1 for m in r.get('data', []) if qatar_day(m['timestamp']) == day)
    except ApiError:
        stories = None
    return feed, stories


KIND_TYPE = {'reel': 'VIDEO', 'image': 'IMAGE', 'carousel': 'CAROUSEL_ALBUM'}


def already_there(post, nth, feed, stories, posted_feed_this_run):
    """nth = which one of its kind this post is within the whole day (1 = first)."""
    k = post['kind']
    if k == 'story':
        if stories is None:
            return not posted_feed_this_run
        return stories >= nth
    same_type = [m for m in feed if m.get('media_type') == KIND_TYPE[k]]
    if any(m.get('caption') for m in feed):
        want = norm(post['caption'])
        return any(norm(m.get('caption')) == want for m in same_type)
    return len(same_type) >= nth


def wait_ready(container):
    start = time.time()
    while True:
        r = call('GET', container, {'fields': 'status_code,status'})
        code = r.get('status_code')
        if code in ('FINISHED', 'PUBLISHED'):
            return
        if code in ('ERROR', 'EXPIRED'):
            raise ApiError(f'upload {container} ended as {code}: {r.get("status")}')
        if time.time() - start > CONTAINER_TIMEOUT:
            raise ApiError(f'upload {container} still {code} after {CONTAINER_TIMEOUT} s')
        time.sleep(5)


def publish(uid, post):
    k = post['kind']
    if k == 'image':
        c = call('POST', f'{uid}/media', {'image_url': post['url'], 'caption': post['caption']})['id']
    elif k == 'carousel':
        kids = []
        for u in post['urls']:
            kid = call('POST', f'{uid}/media', {'image_url': u, 'is_carousel_item': 'true'})['id']
            wait_ready(kid)
            kids.append(kid)
        c = call('POST', f'{uid}/media', {'media_type': 'CAROUSEL', 'children': ','.join(kids), 'caption': post['caption']})['id']
    elif k == 'reel':
        c = call('POST', f'{uid}/media', {'media_type': 'REELS', 'video_url': post['url'], 'caption': post['caption'],
                                      'share_to_feed': 'true', 'thumb_offset': '0'})['id']
    elif k == 'story':
        c = call('POST', f'{uid}/media', {'media_type': 'STORIES', 'video_url': post['url']})['id']
    else:
        raise ApiError(f'unknown kind {k}')
    wait_ready(c)
    return call('POST', f'{uid}/media_publish', {'creation_id': c})['id']


def describe(post):
    k = post['kind']
    name = (post.get('url') or post['urls'][0]).split('/instagram/')[-1]
    extra = f' ({len(post["urls"])} slides)' if k == 'carousel' else ''
    return f'{k:8} {name}{extra}'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('mode', choices=['check', 'post'])
    ap.add_argument('--date')
    ap.add_argument('--slot', choices=['morning', 'evening', 'auto'], default='auto')
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()

    now = datetime.datetime.now(QATAR)
    day = a.date or now.date().isoformat()
    schedule = json.loads((HERE / 'schedule.json').read_text())
    entry = schedule.get(day)

    # With a Unified login token "/me" is the app's system user, not the Instagram account,
    # so the Instagram account id is looked up among the accounts the token was given.
    accounts = call('GET', 'me/assigned_instagram_accounts', {'fields': 'id,username'}).get('data', [])
    me = next((x for x in accounts if x.get('username') == ACCOUNT), None)
    if not me:
        raise ApiError(f'the token is not connected to {ACCOUNT} (it sees: {", ".join(x.get("username", "?") for x in accounts) or "no account"})')
    uid = me['id']
    print(f'account: {me["username"]}   day: {day}   time in Qatar: {now:%H:%M}')
    if a.mode == 'check':
        try:
            lim = call('GET', f'{uid}/content_publishing_limit', {'fields': 'quota_usage,config'})
            print('publishing quota (24 h):', json.dumps(lim.get('data', lim)))
        except ApiError as e:
            print(f'  note: quota not readable ({e})')

    if not entry:
        print('nothing is listed for this day')
        return 0

    if a.slot == 'auto':
        slots = ['morning', 'evening'] if a.date else due_slots(now)
        if not slots:
            print(f'nothing is due yet (morning list from {MORNING_FROM[0]:02}:{MORNING_FROM[1]:02}, evening list from {EVENING_FROM[0]:02}:{EVENING_FROM[1]:02} Qatar time)')
            return 0
    else:
        slots = [a.slot]
    # Number each post within its kind over the whole day, so "the 2nd carousel" means the same in every run.
    seen, numbered = {}, []
    for s_ in ('morning', 'evening'):
        for p in entry[s_]:
            seen[p['kind']] = seen.get(p['kind'], 0) + 1
            if s_ in slots:
                numbered.append((p, seen[p['kind']]))
    print(f'item: {entry["item"]}   lists: {", ".join(slots)}')

    done = failed = 0
    posted_feed = False
    for post, nth in numbered:
        feed, stories = on_account(uid, day)
        if stories is None and post['kind'] == 'story' and nth == 1:
            print('  note: stories cannot be read from the account; see the top of this file for what happens then')
        if already_there(post, nth, feed, stories, posted_feed):
            print(f'  already there  {describe(post)}')
            continue
        if a.mode == 'check' or a.dry_run:
            print(f'  WOULD POST     {describe(post)}')
            posted_feed = posted_feed or post['kind'] != 'story'
            continue
        try:
            media_id = publish(uid, post)
            print(f'  posted         {describe(post)}  -> {media_id}')
            done += 1
            posted_feed = posted_feed or post['kind'] != 'story'
            time.sleep(PAUSE_BETWEEN_POSTS)
        except ApiError as e:
            # Stop here: posting the later ones would put the row on the grid in the wrong order.
            print(f'  FAILED         {describe(post)}\n    {e}')
            failed += 1
            break
    print(f'posted {done}, failed {failed}')
    return 1 if failed else 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except ApiError as e:
        print(f'ERROR: {e}')
        sys.exit(1)
