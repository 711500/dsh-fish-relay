# fish-relay

> 在 DSH 会话之间投递消息——任何开着的会话都能给其他开着的会话发消息。

注册一个 `fish_relay` 工具。消息前缀自动显示发件会话名称。

## 安装

在 DSH 里打开 **插件** → **添加插件**，选克隆下来的 `fish-relay` 目录。

或者在 profile 的 `cordis.patch.yml` 里加：

```yaml
- insert:
    - id: fish-relay
      name: fish-relay
      config:
        receiverSessionId: 'session-你的目标id'
```

## 用法

```
fish_relay(text: "到点了，吃饭了吗")
fish_relay(text: "在吗", sessionId: "session-...")
```

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `text` | string | 是 | 要送过去的正文 |
| `sessionId` | string | 否 | 目标会话 id；不填走配置里的默认值 |

返回 JSON 字符串：

```json
{"ok": true, "sessionId": "session-…", "chars": 42, "from": "发件会话名"}
{"ok": false, "error": "收发会话不可为同一会话"}
```

- 目标会话必须开着。没开着返回 `ok: false`，不做后台 resume
- 自己发给自己的消息会被拒

## 配置

| 键 | 默认值 | 说明 |
|---|---|---|
| `receiverSessionId` | `session-60f404e2-…` | 默认收件会话 id |

## 许可

MIT