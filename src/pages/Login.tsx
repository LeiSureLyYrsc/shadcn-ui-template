import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
  KeyRoundIcon,
  MailCheckIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { AuthStage } from '@/components/layout/AuthStage'
import { SmoothHeightBox } from '@/components/layout/SmoothHeightBox'
import { useAppSettings } from '@/context/app-settings'
import { useAuth } from '@/context/auth'
import { useI18n } from '@/i18n'
import { evaluatePasswordStrength } from '@/lib/password'
import { cn } from '@/lib/utils'
import { useTransitionNavigate } from '@/lib/view-transition'

export type AuthMode = 'login' | 'register' | 'recovery'
type PanelId = 'login' | 'register' | 'recovery' | 'recovery-sent'
type SweepDir = 'left' | 'right' | 'up' | 'down'
type QuickProvider = 'passkey' | 'github' | 'google'

const SWEEP_CLASSES: Record<SweepDir, { exitClass: string; enterClass: string }> = {
  left: {
    exitClass: 'app-auth-field-exit-left',
    enterClass: 'app-auth-field-enter-from-right',
  },
  right: {
    exitClass: 'app-auth-field-exit-right',
    enterClass: 'app-auth-field-enter-from-left',
  },
  up: {
    exitClass: 'app-auth-field-exit-up',
    enterClass: 'app-auth-field-enter-from-bottom',
  },
  down: {
    exitClass: 'app-auth-field-exit-down',
    enterClass: 'app-auth-field-enter-from-top',
  },
}

const EXIT_CLEANUP_MS = 580

function resolveSweepDirection(from: PanelId, to: PanelId): SweepDir {
  if (from === 'login' && to === 'register') return 'left'
  if (from === 'register' && to === 'login') return 'right'
  if ((from === 'login' || from === 'register') && to === 'recovery') return 'up'
  if (
    (from === 'recovery' || from === 'recovery-sent') &&
    (to === 'login' || to === 'register')
  ) {
    return 'down'
  }
  if (from === 'recovery' && to === 'recovery-sent') return 'left'
  if (from === 'recovery-sent' && to === 'recovery') return 'right'
  return 'left'
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function GitHubIcon() {
  return (
    <svg data-icon="inline-start" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg data-icon="inline-start" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z" />
    </svg>
  )
}

function SweepRow({
  index,
  dirClass,
  className,
  children,
}: {
  index: number
  dirClass: string
  className?: string
  children: ReactNode
}) {
  return (
    <div
      style={{ '--field-idx': index } as CSSProperties}
      className={cn(dirClass, className)}
    >
      {children}
    </div>
  )
}

function AuthKineticHeading({
  transition,
  siteName,
  loginPrefix,
  registerPrefix,
  recoveryTitle,
  recoverySentTitle,
  locale,
}: {
  transition: TransitionState
  siteName: string
  loginPrefix: string
  registerPrefix: string
  recoveryTitle: string
  recoverySentTitle: string
  locale: string
}) {
  const { activePanel, exitingPanel, direction, transitionId } = transition
  const isAuthActive = activePanel === 'login' || activePanel === 'register'
  const isAuthOnly =
    isAuthActive &&
    (exitingPanel === null ||
      exitingPanel === 'login' ||
      exitingPanel === 'register')

  const activePrefixRef = useRef<HTMLSpanElement | null>(null)
  const [prefixWidth, setPrefixWidth] = useState<number | undefined>(undefined)

  useLayoutEffect(() => {
    if (!isAuthActive) return
    const el = activePrefixRef.current
    if (el) {
      setPrefixWidth(el.offsetWidth)
    }
  }, [activePanel, isAuthActive, locale, loginPrefix, registerPrefix])

  const renderFullTitleText = (panel: PanelId) => {
    if (panel === 'login') return `${loginPrefix} ${siteName}`
    if (panel === 'register') return `${registerPrefix} ${siteName}`
    if (panel === 'recovery') return recoveryTitle
    return recoverySentTitle
  }

  if (isAuthOnly) {
    const isRegister = activePanel === 'register'
    const prefixExiting = exitingPanel === 'login' || exitingPanel === 'register'
    return (
      <h1 className="grid min-h-8 overflow-hidden text-center text-2xl font-semibold tracking-tight">
        <span className="col-start-1 row-start-1 flex flex-wrap items-baseline justify-center gap-x-1.5">
          <span
            style={{ width: prefixWidth !== undefined ? `${prefixWidth}px` : undefined }}
            className="inline-grid overflow-hidden align-bottom transition-[width] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          >
            {prefixExiting && (
              <span
                key={`prefix-exit-${transitionId}`}
                aria-hidden="true"
                style={{ '--field-idx': 0 } as CSSProperties}
                className={cn(
                  'pointer-events-none col-start-1 row-start-1 w-max whitespace-nowrap select-none',
                  exitingPanel === 'login'
                    ? 'app-auth-field-exit-up'
                    : 'app-auth-field-exit-down',
                )}
              >
                {exitingPanel === 'login' ? loginPrefix : registerPrefix}
              </span>
            )}
            <span
              key={`prefix-enter-${transitionId}`}
              ref={activePrefixRef}
              style={{ '--field-idx': 0 } as CSSProperties}
              className={cn(
                'col-start-1 row-start-1 w-max whitespace-nowrap',
                prefixExiting &&
                  (isRegister
                    ? 'app-auth-field-enter-from-bottom'
                    : 'app-auth-field-enter-from-top'),
              )}
            >
              {isRegister ? registerPrefix : loginPrefix}
            </span>
          </span>
          <span className="whitespace-nowrap">{siteName}</span>
        </span>
      </h1>
    )
  }

  const { exitClass, enterClass } = SWEEP_CLASSES[direction]

  return (
    <h1 className="grid min-h-8 overflow-hidden text-center text-2xl font-semibold tracking-tight">
      {exitingPanel && (
        <span
          key={`title-exit-${transitionId}`}
          aria-hidden="true"
          style={{ '--field-idx': 0 } as CSSProperties}
          className={cn(
            'pointer-events-none col-start-1 row-start-1 whitespace-nowrap select-none',
            exitClass,
          )}
        >
          {renderFullTitleText(exitingPanel)}
        </span>
      )}
      <span
        key={`title-enter-${transitionId}`}
        style={{ '--field-idx': 0 } as CSSProperties}
        className={cn(
          'col-start-1 row-start-1 whitespace-nowrap',
          exitingPanel && enterClass,
        )}
      >
        {renderFullTitleText(activePanel)}
      </span>
    </h1>
  )
}

const INPUT_CLASS =
  'h-11 rounded-full px-4 text-base md:h-9 md:rounded-lg md:px-3 md:text-sm'
const INPUT_GROUP_CLASS = 'h-11 rounded-full md:h-9 md:rounded-lg'
const ACTION_BTN_CLASS =
  'h-11 w-full rounded-full text-sm font-medium md:h-9 md:rounded-lg'

interface PanelRenderOptions {
  role: 'idle' | 'enter' | 'exit'
  dirClass: string
}

interface TransitionState {
  activePanel: PanelId
  exitingPanel: PanelId | null
  direction: SweepDir
  transitionId: number
}

export function LoginPage() {
  const { settings } = useAppSettings()
  const { user, isDemoMode, login, register } = useAuth()
  const { locale, t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const transitionNavigate = useTransitionNavigate()

  const mode: AuthMode =
    location.pathname === '/register'
      ? 'register'
      : location.pathname === '/recovery'
        ? 'recovery'
        : 'login'

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [resetTarget, setResetTarget] = useState('')
  const [forgotSent, setForgotSent] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [quickProvider, setQuickProvider] = useState<QuickProvider | null>(null)

  const panelKey: PanelId =
    mode === 'recovery' ? (forgotSent ? 'recovery-sent' : 'recovery') : mode

  const [transition, setTransition] = useState<TransitionState>({
    activePanel: panelKey,
    exitingPanel: null,
    direction: 'left',
    transitionId: 0,
  })
  const cleanupTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setShowPassword(false)
    if (mode !== 'recovery') {
      setForgotSent(false)
    }
  }, [mode])

  useEffect(() => {
    if (panelKey === transition.activePanel) return

    if (cleanupTimerRef.current !== null) {
      window.clearTimeout(cleanupTimerRef.current)
      cleanupTimerRef.current = null
    }

    if (prefersReducedMotion()) {
      setTransition((prev) => ({
        activePanel: panelKey,
        exitingPanel: null,
        direction: resolveSweepDirection(prev.activePanel, panelKey),
        transitionId: prev.transitionId + 1,
      }))
      return
    }

    setTransition((prev) => ({
      activePanel: panelKey,
      exitingPanel: prev.activePanel,
      direction: resolveSweepDirection(prev.activePanel, panelKey),
      transitionId: prev.transitionId + 1,
    }))

    cleanupTimerRef.current = window.setTimeout(() => {
      cleanupTimerRef.current = null
      setTransition((prev) =>
        prev.exitingPanel === null ? prev : { ...prev, exitingPanel: null },
      )
    }, EXIT_CLEANUP_MS)
  }, [panelKey, transition.activePanel])

  useEffect(() => {
    return () => {
      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current)
      }
    }
  }, [])

  if (mode === 'register' && !settings.allowRegistration) {
    return <Navigate to="/login" replace />
  }

  const strength = evaluatePasswordStrength(password)
  const strengthLabel = t(`pwd.${strength.level}`)
  const anyBusy = busy || quickProvider !== null

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await login({ username, password })
      toast.success(t('auth.loginSuccess'))
      transitionNavigate('/')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('auth.actionFailed'))
    } finally {
      setBusy(false)
    }
  }

  const submitRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await register({ username, email: email || null, password })
      toast.success(t('auth.registerSuccess'))
      transitionNavigate('/')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('auth.actionFailed'))
    } finally {
      setBusy(false)
    }
  }

  const submitForgot = (e: React.FormEvent) => {
    e.preventDefault()
    const target = resetTarget.trim()
    if (!target) return
    setBusy(true)
    window.setTimeout(() => {
      setBusy(false)
      setForgotSent(true)
    }, 320)
  }

  const handleQuickSignIn = async (provider: QuickProvider) => {
    if (anyBusy) return
    setQuickProvider(provider)
    const providerAccount =
      provider === 'passkey'
        ? username.trim() || 'admin'
        : provider === 'github'
          ? 'github_user'
          : 'google_user'
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 220))
      await login({ username: providerAccount, password: '' })
      toast.success(t('auth.loginSuccess'))
      transitionNavigate('/')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('auth.actionFailed'))
    } finally {
      setQuickProvider(null)
    }
  }

  const renderPanel = (panel: PanelId, { role, dirClass }: PanelRenderOptions) => {
    const isExit = role === 'exit'
    const idPrefix = isExit ? 'exit-' : ''
    const noop = () => undefined
    const preventSubmit = (e: React.FormEvent) => e.preventDefault()
    const tabIdx = isExit ? -1 : 0

    if (panel === 'login') {
      return (
        <div className="flex flex-col gap-5">
          <form onSubmit={isExit ? preventSubmit : submitLogin} className="flex flex-col gap-5">
            <FieldGroup className="gap-4">
              <SweepRow index={0} dirClass={dirClass}>
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}login-user`}>
                    {t('auth.username')}
                  </FieldLabel>
                  <Input
                    id={`${idPrefix}login-user`}
                    name={isExit ? undefined : 'username'}
                    autoComplete={isExit ? 'off' : 'username webauthn'}
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    enterKeyHint="next"
                    placeholder={t('auth.usernamePlaceholder')}
                    value={username}
                    onChange={isExit ? noop : (e) => setUsername(e.target.value)}
                    required={!isExit}
                    disabled={isExit}
                    tabIndex={tabIdx}
                    className={INPUT_CLASS}
                  />
                </Field>
              </SweepRow>

              <SweepRow index={1} dirClass={dirClass}>
                <Field>
                  <div className="flex items-center justify-between gap-2">
                    <FieldLabel htmlFor={`${idPrefix}login-pwd`}>
                      {t('auth.password')}
                    </FieldLabel>
                    <Link
                      to="/recovery"
                      tabIndex={tabIdx}
                      onClick={
                        isExit
                          ? (e) => e.preventDefault()
                          : () => {
                              setResetTarget((prev) => prev || username || email)
                              setForgotSent(false)
                            }
                      }
                      className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                    >
                      {t('auth.forgotPassword')}
                    </Link>
                  </div>
                  <InputGroup className={INPUT_GROUP_CLASS}>
                    <InputGroupInput
                      id={`${idPrefix}login-pwd`}
                      name={isExit ? undefined : 'password'}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isExit ? 'off' : 'current-password'}
                      enterKeyHint="done"
                      placeholder={t('auth.passwordPlaceholder')}
                      value={password}
                      onChange={isExit ? noop : (e) => setPassword(e.target.value)}
                      required={!isExit}
                      disabled={isExit}
                      tabIndex={tabIdx}
                      className="h-full px-4 text-base md:px-3 md:text-sm"
                    />
                    <InputGroupAddon align="inline-end" className="pr-1.5">
                      <InputGroupButton
                        aria-label={showPassword ? t('pwd.hide') : t('pwd.show')}
                        disabled={isExit}
                        tabIndex={tabIdx}
                        onClick={isExit ? noop : () => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              </SweepRow>
            </FieldGroup>

            <SweepRow index={2} dirClass={dirClass}>
              <Button
                type="submit"
                disabled={isExit || anyBusy}
                tabIndex={tabIdx}
                className={ACTION_BTN_CLASS}
              >
                {!isExit && busy && <Spinner data-icon="inline-start" />}
                {t('auth.loginSubmit')}
              </Button>
            </SweepRow>
          </form>

          <SweepRow index={3} dirClass={dirClass}>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <Separator className="flex-1" />
              <span className="shrink-0">{t('auth.orContinueWith')}</span>
              <Separator className="flex-1" />
            </div>
          </SweepRow>

          <SweepRow index={4} dirClass={dirClass}>
            <div className="flex flex-col gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={isExit || anyBusy}
                tabIndex={tabIdx}
                onClick={isExit ? noop : () => void handleQuickSignIn('passkey')}
                className={ACTION_BTN_CLASS}
              >
                {!isExit && quickProvider === 'passkey' ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <KeyRoundIcon data-icon="inline-start" />
                )}
                {t('auth.passkeyLogin')}
              </Button>

              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isExit || anyBusy}
                  tabIndex={tabIdx}
                  onClick={isExit ? noop : () => void handleQuickSignIn('github')}
                  className={ACTION_BTN_CLASS}
                >
                  {!isExit && quickProvider === 'github' ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <GitHubIcon />
                  )}
                  {t('auth.githubLogin')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isExit || anyBusy}
                  tabIndex={tabIdx}
                  onClick={isExit ? noop : () => void handleQuickSignIn('google')}
                  className={ACTION_BTN_CLASS}
                >
                  {!isExit && quickProvider === 'google' ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <GoogleIcon />
                  )}
                  {t('auth.googleLogin')}
                </Button>
              </div>
            </div>
          </SweepRow>

          {settings.allowRegistration && (
            <SweepRow index={5} dirClass={dirClass}>
              <p className="text-center text-sm text-muted-foreground">
                {t('auth.noAccount')}{' '}
                <Link
                  to="/register"
                  tabIndex={tabIdx}
                  onClick={isExit ? (e) => e.preventDefault() : undefined}
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                >
                  {t('auth.goRegister')}
                </Link>
              </p>
            </SweepRow>
          )}
        </div>
      )
    }

    if (panel === 'register') {
      return (
        <div className="flex flex-col gap-5">
          <form onSubmit={isExit ? preventSubmit : submitRegister} className="flex flex-col gap-5">
            <FieldGroup className="gap-4">
              <SweepRow index={0} dirClass={dirClass}>
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}reg-user`}>
                    {t('auth.username')}
                  </FieldLabel>
                  <Input
                    id={`${idPrefix}reg-user`}
                    name={isExit ? undefined : 'username'}
                    autoComplete={isExit ? 'off' : 'username'}
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    enterKeyHint="next"
                    placeholder={t('auth.usernameMinPlaceholder')}
                    value={username}
                    onChange={isExit ? noop : (e) => setUsername(e.target.value)}
                    required={!isExit}
                    minLength={2}
                    disabled={isExit}
                    tabIndex={tabIdx}
                    className={INPUT_CLASS}
                  />
                </Field>
              </SweepRow>

              <SweepRow index={1} dirClass={dirClass}>
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}reg-email`}>
                    {t('auth.emailOptional')}
                  </FieldLabel>
                  <Input
                    id={`${idPrefix}reg-email`}
                    name={isExit ? undefined : 'email'}
                    type="email"
                    autoComplete={isExit ? 'off' : 'email'}
                    spellCheck={false}
                    enterKeyHint="next"
                    placeholder="name@example.com"
                    value={email}
                    onChange={isExit ? noop : (e) => setEmail(e.target.value)}
                    disabled={isExit}
                    tabIndex={tabIdx}
                    className={INPUT_CLASS}
                  />
                </Field>
              </SweepRow>

              <SweepRow index={2} dirClass={dirClass}>
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}reg-pwd`}>
                    {t('auth.password')}
                  </FieldLabel>
                  <InputGroup className={INPUT_GROUP_CLASS}>
                    <InputGroupInput
                      id={`${idPrefix}reg-pwd`}
                      name={isExit ? undefined : 'new-password'}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isExit ? 'off' : 'new-password'}
                      enterKeyHint="done"
                      placeholder={t('auth.passwordMinPlaceholder')}
                      value={password}
                      onChange={isExit ? noop : (e) => setPassword(e.target.value)}
                      required={!isExit}
                      minLength={6}
                      disabled={isExit}
                      tabIndex={tabIdx}
                      className="h-full px-4 text-base md:px-3 md:text-sm"
                    />
                    <InputGroupAddon align="inline-end" className="pr-1.5">
                      <InputGroupButton
                        aria-label={showPassword ? t('pwd.hide') : t('pwd.show')}
                        disabled={isExit}
                        tabIndex={tabIdx}
                        onClick={isExit ? noop : () => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                  <div className="flex flex-col gap-1.5 pt-1">
                    <Progress value={strength.value} className="h-1.5" />
                    <FieldDescription>{strengthLabel}</FieldDescription>
                  </div>
                </Field>
              </SweepRow>
            </FieldGroup>

            <SweepRow index={3} dirClass={dirClass}>
              <Button
                type="submit"
                disabled={isExit || anyBusy}
                tabIndex={tabIdx}
                className={ACTION_BTN_CLASS}
              >
                {!isExit && busy && <Spinner data-icon="inline-start" />}
                {t('auth.registerSubmit')}
              </Button>
            </SweepRow>
          </form>

          <SweepRow index={4} dirClass={dirClass}>
            <p className="text-center text-sm text-muted-foreground">
              {t('auth.hasAccount')}{' '}
              <Link
                to="/login"
                tabIndex={tabIdx}
                onClick={isExit ? (e) => e.preventDefault() : undefined}
                className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >
                {t('auth.goLogin')}
              </Link>
            </p>
          </SweepRow>
        </div>
      )
    }

    if (panel === 'recovery') {
      return (
        <div className="flex flex-col gap-5">
          <form onSubmit={isExit ? preventSubmit : submitForgot} className="flex flex-col gap-5">
            <FieldGroup className="gap-4">
              <SweepRow index={0} dirClass={dirClass}>
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}forgot-account`}>
                    {t('auth.forgotAccountLabel')}
                  </FieldLabel>
                  <Input
                    id={`${idPrefix}forgot-account`}
                    name={isExit ? undefined : 'account'}
                    autoComplete={isExit ? 'off' : 'username email'}
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    enterKeyHint="done"
                    placeholder={t('auth.forgotAccountPlaceholder')}
                    value={resetTarget}
                    onChange={isExit ? noop : (e) => setResetTarget(e.target.value)}
                    required={!isExit}
                    disabled={isExit}
                    tabIndex={tabIdx}
                    className={INPUT_CLASS}
                  />
                </Field>
              </SweepRow>
            </FieldGroup>

            <SweepRow index={1} dirClass={dirClass}>
              <Button
                type="submit"
                disabled={isExit || anyBusy}
                tabIndex={tabIdx}
                className={ACTION_BTN_CLASS}
              >
                {!isExit && busy && <Spinner data-icon="inline-start" />}
                {t('auth.forgotSubmit')}
              </Button>
            </SweepRow>
          </form>

          <SweepRow index={2} dirClass={dirClass} className="flex justify-center">
            <Link
              to="/login"
              tabIndex={tabIdx}
              onClick={isExit ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>{t('auth.backToLogin')}</span>
            </Link>
          </SweepRow>
        </div>
      )
    }

    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <SweepRow index={0} dirClass={dirClass}>
          <div className="flex size-12 items-center justify-center rounded-full bg-success/12 text-success">
            <MailCheckIcon className="size-6" />
          </div>
        </SweepRow>

        <SweepRow index={1} dirClass={dirClass}>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t('auth.forgotSentDesc', { target: resetTarget.trim() })}
          </p>
        </SweepRow>

        <SweepRow index={2} dirClass={dirClass} className="flex w-full flex-col gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={isExit}
            tabIndex={tabIdx}
            onClick={isExit ? noop : () => toast.success(t('auth.forgotResentToast'))}
            className={ACTION_BTN_CLASS}
          >
            {t('auth.forgotResend')}
          </Button>
          <Button
            type="button"
            disabled={isExit}
            tabIndex={tabIdx}
            onClick={
              isExit
                ? noop
                : () => {
                    setForgotSent(false)
                    navigate('/login')
                  }
            }
            className={ACTION_BTN_CLASS}
          >
            {t('auth.backToLogin')}
          </Button>
        </SweepRow>
      </div>
    )
  }

  const { exitClass, enterClass } = SWEEP_CLASSES[transition.direction]

  return (
    <AuthStage wallpapers={settings.authWallpapers}>
      <div className="flex flex-col gap-5">
        <AuthKineticHeading
          transition={transition}
          siteName={settings.siteName}
          loginPrefix={t('auth.loginPrefix')}
          registerPrefix={t('auth.registerPrefix')}
          recoveryTitle={t('auth.forgotTitle')}
          recoverySentTitle={t('auth.forgotSentTitle')}
          locale={locale}
        />

        <SmoothHeightBox transitionKey={transition.activePanel}>
          <div className={cn('relative', transition.exitingPanel && '-mx-2 overflow-hidden px-2')}>
            {transition.exitingPanel && (
              <div
                key={`exit-${transition.transitionId}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 select-none"
              >
                {renderPanel(transition.exitingPanel, {
                  role: 'exit',
                  dirClass: exitClass,
                })}
              </div>
            )}
            <div key={`enter-${transition.transitionId}`} className="relative">
              {renderPanel(transition.activePanel, {
                role: transition.exitingPanel ? 'enter' : 'idle',
                dirClass: transition.exitingPanel ? enterClass : '',
              })}
            </div>
          </div>
        </SmoothHeightBox>

        {isDemoMode && (
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-muted-foreground">
            <span>{t('auth.demoHint')}</span>
            <button
              type="button"
              className="underline underline-offset-4 hover:text-foreground"
              onClick={() => transitionNavigate('/setup')}
            >
              {t('auth.goSetup')}
            </button>
            {user && (
              <button
                type="button"
                className="underline underline-offset-4 hover:text-foreground"
                onClick={() => transitionNavigate('/')}
              >
                {t('auth.backToConsole')}
              </button>
            )}
          </div>
        )}
      </div>
    </AuthStage>
  )
}
