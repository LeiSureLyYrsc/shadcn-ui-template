import { useEffect, useRef, useState } from 'react'
import { BrainIcon, SendIcon, Trash2Icon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import { Message, MessageContent, MessageFooter, MessageHeader } from '@/components/ui/message'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'
import { CHAT_PRESETS } from '@/data/mock-data'
import { useI18n } from '@/i18n'

interface ChatMsg {
  id: string
  role: 'user' | 'assistant'
  content: string
  reasoning?: string
  meta?: string
}

const STARTER_PROMPTS_ZH = [
  '帮我梳理控制台导航结构',
  '解释 OKLCH 语义令牌用法',
  '给出一个 CRUD 抽屉组件示例',
] as const

const STARTER_PROMPTS_EN = [
  'Outline the console navigation structure',
  'Explain OKLCH semantic color tokens',
  'Show a CRUD drawer component example',
] as const

export function ChatPlaygroundPage() {
  const { locale, t } = useI18n()
  const [presetId, setPresetId] = useState<string>(CHAT_PRESETS[0].value)
  const [mode, setMode] = useState<'standard' | 'thinking' | 'concise'>('thinking')
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const timerRef = useRef<number | null>(null)

  const starterPrompts = locale === 'en-US' ? STARTER_PROMPTS_EN : STARTER_PROMPTS_ZH

  const preset =
    CHAT_PRESETS.find((item) => item.value === presetId) ?? CHAT_PRESETS[0]

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current)
    }
  }, [])

  const presetOptions = CHAT_PRESETS.map((item) => ({
    value: item.value,
    label: item.label,
    description: item.description,
  }))

  const handleModeChange = (value: string) => {
    if (value === 'standard' || value === 'thinking' || value === 'concise') {
      setMode(value)
    }
  }

  const send = (overrideText?: string) => {
    const text = (overrideText ?? input).trim()
    if (!text || streaming) return

    const userMsg: ChatMsg = { id: crypto.randomUUID(), role: 'user', content: text }
    const assistantId = crypto.randomUUID()
    const history = [...messages, userMsg]
    setMessages([
      ...history,
      { id: assistantId, role: 'assistant', content: '', reasoning: '' },
    ])
    setInput('')
    setStreaming(true)

    const fullReasoning = mode === 'thinking' ? preset.reasoning : ''
    const fullContent = preset.reply(text)
    let rIndex = 0
    let cIndex = 0
    const startedAt = performance.now()

    timerRef.current = window.setInterval(() => {
      if (rIndex < fullReasoning.length) {
        rIndex = Math.min(fullReasoning.length, rIndex + 6)
      } else if (cIndex < fullContent.length) {
        cIndex = Math.min(fullContent.length, cIndex + 8)
      }

      const done = rIndex >= fullReasoning.length && cIndex >= fullContent.length
      const elapsed = Math.round(performance.now() - startedAt)

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                reasoning: fullReasoning.slice(0, rIndex),
                content: fullContent.slice(0, cIndex),
                meta: done ? `${preset.label} · ${mode} · ${elapsed} ms` : undefined,
              }
            : m,
        ),
      )

      if (done) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current)
          timerRef.current = null
        }
        setStreaming(false)
      }
    }, 32)
  }

  return (
    <div className="flex h-[calc(100svh-10.5rem-env(safe-area-inset-bottom))] flex-col md:h-[calc(100svh-6.5rem)]">
      <Card className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden py-0">
        <CardHeader className="gap-0 border-b p-0">
          <CardTitle className="sr-only">{t('chat.title')}</CardTitle>

          {/* Desktop toolbar */}
          <div className="hidden flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:flex">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-xs font-medium whitespace-nowrap text-muted-foreground">
                  {t('chat.presetLabel')}
                </span>
                <Combobox
                  value={presetId}
                  onValueChange={setPresetId}
                  placeholder={t('chat.presetPlaceholder')}
                  searchPlaceholder={t('chat.presetSearch')}
                  searchable={false}
                  className="w-44"
                  options={presetOptions}
                />
              </div>

              <ToggleGroup
                type="single"
                value={mode}
                onValueChange={handleModeChange}
                variant="outline"
                size="sm"
                spacing={1}
              >
                <ToggleGroupItem value="standard">{t('chat.modeStandard')}</ToggleGroupItem>
                <ToggleGroupItem value="thinking">{t('chat.modeThinking')}</ToggleGroupItem>
                <ToggleGroupItem value="concise">{t('chat.modeConcise')}</ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="hidden lg:inline-flex">
                {preset.label}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMessages([])}
                disabled={streaming || !messages.length}
              >
                <Trash2Icon data-icon="inline-start" />
                {t('chat.clear')}
              </Button>
            </div>
          </div>

          {/* Mobile compact toolbar */}
          <div className="flex flex-col gap-2.5 px-3 py-2.5 sm:hidden">
            <div className="flex items-center gap-2">
              <Combobox
                value={presetId}
                onValueChange={setPresetId}
                placeholder={t('chat.presetPlaceholder')}
                searchPlaceholder={t('chat.presetSearch')}
                searchable={false}
                className="min-w-0 flex-1"
                options={presetOptions}
              />
              <Button
                variant="outline"
                size="icon-sm"
                aria-label={t('chat.clear')}
                onClick={() => setMessages([])}
                disabled={streaming || !messages.length}
                className="shrink-0"
              >
                <Trash2Icon />
              </Button>
            </div>

            <ToggleGroup
              type="single"
              value={mode}
              onValueChange={handleModeChange}
              variant="outline"
              size="sm"
              spacing={1}
              className="grid w-full grid-cols-3"
            >
              <ToggleGroupItem value="standard" className="w-full justify-center">
                {t('chat.modeStandard')}
              </ToggleGroupItem>
              <ToggleGroupItem value="thinking" className="w-full justify-center">
                {t('chat.modeThinking')}
              </ToggleGroupItem>
              <ToggleGroupItem value="concise" className="w-full justify-center">
                {t('chat.modeConcise')}
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </CardHeader>

        <CardContent className="flex min-h-0 flex-1 flex-col gap-0 p-0">
          <MessageScrollerProvider autoScroll>
            <MessageScroller className="min-h-0 flex-1">
              <MessageScrollerViewport>
                <MessageScrollerContent className="flex flex-col gap-3 p-3 sm:gap-4 sm:p-4">
                  {messages.length === 0 && (
                    <Empty>
                      <EmptyHeader>
                        <EmptyTitle>{t('chat.emptyTitle')}</EmptyTitle>
                        <EmptyDescription>{t('chat.emptyDesc')}</EmptyDescription>
                      </EmptyHeader>
                      <EmptyContent className="max-w-lg">
                        <div className="flex flex-wrap justify-center gap-2">
                          {starterPrompts.map((prompt) => (
                            <Button
                              key={prompt}
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={streaming}
                              onClick={() => send(prompt)}
                            >
                              {prompt}
                            </Button>
                          ))}
                        </div>
                      </EmptyContent>
                    </Empty>
                  )}
                  {messages.map((m) => (
                    <MessageScrollerItem
                      key={m.id}
                      messageId={m.id}
                      scrollAnchor={m.role === 'user'}
                    >
                      <Message align={m.role === 'user' ? 'end' : 'start'}>
                        <MessageContent>
                          <MessageHeader>
                            {m.role === 'user' ? t('chat.you') : preset.label}
                          </MessageHeader>
                          {m.reasoning && (
                            <Trace>
                              <TraceCollapsible
                                defaultOpen={
                                  streaming && m.id === messages[messages.length - 1]?.id
                                }
                              >
                                <TraceCollapsibleTrigger>
                                  <TraceLine
                                    status={streaming && !m.content ? 'running' : undefined}
                                  >
                                    <TraceIcon>
                                      <BrainIcon />
                                    </TraceIcon>
                                    <TraceTitle>
                                      {streaming && !m.content
                                        ? t('chat.thinking')
                                        : t('chat.reasoning')}
                                    </TraceTitle>
                                  </TraceLine>
                                </TraceCollapsibleTrigger>
                                <TraceCollapsibleContent className="whitespace-pre-wrap">
                                  {m.reasoning}
                                </TraceCollapsibleContent>
                              </TraceCollapsible>
                            </Trace>
                          )}
                          <Bubble
                            variant={m.role === 'user' ? 'default' : 'muted'}
                            align={m.role === 'user' ? 'end' : 'start'}
                          >
                            <BubbleContent className="whitespace-pre-wrap">
                              {m.content ||
                                (streaming ? (
                                  <span className="text-muted-foreground">
                                    {t('chat.generating')}
                                  </span>
                                ) : (
                                  '—'
                                ))}
                            </BubbleContent>
                          </Bubble>
                          {m.meta && (
                            <MessageFooter className="tabular-nums">{m.meta}</MessageFooter>
                          )}
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  ))}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>

          <div className="border-t bg-card/50 p-2.5 sm:p-3">
            <InputGroup>
              <InputGroupTextarea
                rows={1}
                placeholder={t('chat.inputPlaceholder')}
                className="min-h-10 max-h-32 resize-none py-2 text-sm"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    send()
                  }
                }}
              />
              <InputGroupAddon align="inline-end">
                <Button
                  size="icon-sm"
                  aria-label={t('chat.sendAria')}
                  className="sm:hidden"
                  disabled={streaming || !input.trim()}
                  onClick={() => send()}
                >
                  {streaming ? <Spinner /> : <SendIcon />}
                </Button>
                <Button
                  size="sm"
                  className="hidden sm:inline-flex"
                  disabled={streaming || !input.trim()}
                  onClick={() => send()}
                >
                  {streaming ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <SendIcon data-icon="inline-start" />
                  )}
                  {t('chat.send')}
                </Button>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
