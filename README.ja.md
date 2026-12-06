# fish-relay

> DSHのセッション間でメッセージを中継します。開いているセッションなら、どのセッションからでも他のセッションに送信できます。

`fish_relay` ツールを登録します。メッセージの先頭には、送信元セッション名が自動で表示されます。

## インストール

DSHで **Plugins** → **Add plugin** を開き、クローンした `fish-relay` ディレクトリを選択。

または profile の `cordis.patch.yml` に以下を追加：

```yaml
- insert:
    - id: fish-relay
      name: fish-relay
      config:
        receiverSessionId: 'session-あなたのターゲットID'
```

## 使い方

```
fish_relay(text: "ご飯の時間だよ！")
fish_relay(text: "もしもし", sessionId: "session-...")
```

| パラメータ | 型 | 必須 | 説明 |
|---|---|---|---|
| `text` | string | はい | 送信する本文 |
| `sessionId` | string | いいえ | 宛先セッションID。未指定時は config の `receiverSessionId` を使用 |

戻り値（JSON文字列）：

```json
{"ok": true, "sessionId": "session-…", "chars": 42, "from": "送信元セッション名"}
{"ok": false, "error": "收发会话不可为同一会话"}
```

- 宛先セッションは必ず開いている必要があります。閉じている場合は `ok: false` が返ります（自動再開はしません）。
- 同じセッションから自分自身への送信は拒否されます。

## 設定

| キー | デフォルト | 説明 |
|---|---|---|
| `receiverSessionId` | `session-60f404e2-…` | デフォルトの宛先セッションID |

## ライセンス

MIT