// fish-relay — 把一条 DSH 会话的消息直接投递到另一条已开着的会话。
// 只认已经开着的会话：ctx.agents.get() 拿不到就返回 ok:false，不做后台 resume。

import Schema from '@deepseek-ai/schemastery'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { defineTool } from '@deepseek-ai/dsh-tools'

export const name = 'fish-relay'

export const inject = ['agents', 'tools']

const SOURCE = { kind: 'plugin:fish-relay' }

export const Config = Schema.object({
  receiverSessionId: Schema.string()
    .default('session-60f404e2-1ca6-4d01-ae0c-2c07dc30024b')
    .description('默认收件会话 id；不填 sessionId 时投递到这里。'),
})

/** 从 agent 身上取可读名称：标题优先，没有就取 id 后半段。 */
function sessionName(agent) {
  if (!agent) return ''
  const title = agent.session?.title ?? agent.title
  if (title) return title
  const id = agent.session?.id ?? agent.id ?? ''
  const short = id.replace(/^session-/, '')
  return short.length > 12 ? short.slice(0, 12) + '…' : short
}

function makeMessage(text, senderName) {
  return createUserMessage({
    content: [{ type: 'text', text: `【来自${senderName || '未知会话'}】\n${text}` }],
    source: SOURCE,
  })
}

export function apply(ctx, config) {
  const logger = ctx.logger('fish-relay')

  ctx.tools.register(
    defineTool({
      name: 'fish_relay',
      description:
        `把一条消息直接投递到另一个 DSH 会话` +
        `（不填 sessionId 就投给默认收件人，id ${config.receiverSessionId || '未设置'}）。` +
        '目标会话必须开着（agent 还活着），否则返回 ok:false，不做后台 resume。' +
        '正文会自动加上「【来自当前会话名称】」前缀。',
      parameters: {
        text: { type: 'string', required: true, description: '要送过去的正文。' },
        sessionId: { type: 'string', description: '目标会话 id；不填则用配置里的默认值。' },
      },
      output: { schema: { type: 'string' }, render: (_a, v) => [{ type: 'text', text: v }] },
      async execute(args) {
        const target = String(args.sessionId || config.receiverSessionId || '').trim()
        const body = String(args.text ?? '')

        if (!body.trim()) return JSON.stringify({ ok: false, error: '正文为空' })
        if (!target) return JSON.stringify({ ok: false, error: '没有收件会话 id' })
        if (typeof ctx.agents?.get !== 'function') {
          return JSON.stringify({ ok: false, error: '宿主没有 agents 服务，无法投递' })
        }

        const initiator = ctx.agents.currentInitiator?.()
        const myName = sessionName(initiator) || '未知会话'

        if (initiator) {
          const myId = initiator.session?.id ?? initiator.id
          if (myId === target) {
            return JSON.stringify({ ok: false, error: '收发会话不可为同一会话' })
          }
        }

        const agent = ctx.agents.get(target)
        if (!agent) {
          return JSON.stringify({
            ok: false,
            error: `目标会话没开着（agents.get 拿不到 ${target}），先在 DSH 里打开它`,
          })
        }

        const message = makeMessage(body, myName)

        try {
          const pending = (() => {
            try {
              return ctx.agents.withInitiator(agent, () => agent.followup(message))
            } catch {
              return agent.followup(message)
            }
          })()
          if (pending && typeof pending.then === 'function') {
            pending.catch((e) => logger.warn(`投递后失败：${e?.message ?? e}`))
          }
        } catch (e) {
          return JSON.stringify({ ok: false, error: String(e?.message ?? e) })
        }

        logger.info(`「${myName}」→ ${target}（${body.length} 字）`)
        return JSON.stringify({ ok: true, sessionId: target, chars: body.length, from: myName })
      },
    })
  )
}