
[README.md](https://github.com/user-attachments/files/35932601/README.md)
# fish-relay

> Relay messages between DSH sessions — any open session can send to any other open session.

Registers a `fish_relay` tool. The message prefix automatically shows the sender's session name.

## Install

In DSH, open **Plugins** → **Add plugin** → choose the cloned `fish-relay` directory.

Or add a row to your profile's `cordis.patch.yml`:

```yaml
- insert:
    - id: fish-relay
      name: fish-relay
      config:
        receiverSessionId: 'session-your-target-id'
```

## Usage

```
fish_relay(text: "Time to eat!")
fish_relay(text: "Hey", sessionId: "session-...")
```

| Parameter | Type | Required | Description |
|---|---|---|---|
| `text` | string | yes | Message body |
| `sessionId` | string | no | Target session id; falls back to `receiverSessionId` in config |

Returns a JSON string:

```json
{"ok": true, "sessionId": "session-…", "chars": 42, "from": "sender-session-name"}
{"ok": false, "error": "收发会话不可为同一会话"}
```

- Target session must be open (agent alive). Closed sessions return `ok: false` — no auto-resume.
- Messages from the same session to itself are rejected.

## Configuration

| Key | Default | Description |
|---|---|---|
| `receiverSessionId` | `session-60f404e2-…` | Default target session id |

## License

MIT
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
