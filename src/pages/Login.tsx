import { useEffect, useState } from 'react'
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
import { useTransitionNavigate } from '@/lib/view-transition'

export type AuthMode = 'login' | 'register' | 'recovery'
type QuickProvider = 'passkey' | 'github' | 'google'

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

const INPUT_CLASS =
  'h-11 rounded-full px-4 text-base md:h-9 md:rounded-lg md:px-3 md:text-sm'
const INPUT_GROUP_CLASS = 'h-11 rounded-full md:h-9 md:rounded-lg'
const ACTION_BTN_CLASS =
  'h-11 w-full rounded-full text-sm font-medium md:h-9 md:rounded-lg'

export function LoginPage() {
  const { settings } = useAppSettings()
  const { user, isDemoMode, login, register } = useAuth()
  const { t } = useI18n()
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

  useEffect(() => {
    setShowPassword(false)
    if (mode !== 'recovery') {
      setForgotSent(false)
    }
  }, [mode])

  if (mode === 'register' && !settings.allowRegistration) {
    return <Navigate to="/login" replace />
  }

  const strength = evaluatePasswordStrength(password)
  const strengthLabel = t(`pwd.${strength.level}`)
  const anyBusy = busy || quickProvider !== null

  const submitAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      if (mode === 'login') {
        await login({ username, password })
        toast.success(t('auth.loginSuccess'))
      } else {
        await register({ username, email: email || null, password })
        toast.success(t('auth.registerSuccess'))
      }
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

  const panelKey =
    mode === 'recovery' ? (forgotSent ? 'recovery-sent' : 'recovery-form') : mode

  return (
    <AuthStage wallpapers={settings.authWallpapers}>
      <div className="flex flex-col gap-5">
        <SmoothHeightBox>
          <div key={panelKey} className="app-auth-panel-enter flex flex-col gap-6">
            {mode === 'login' && (
              <>
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {t('auth.loginTitle')}
                  </h1>
                  <p className="text-sm text-muted-foreground">{t('auth.loginDesc')}</p>
                </div>

                <form onSubmit={submitAuth} className="flex flex-col gap-5">
                  <FieldGroup className="gap-4">
                    <Field>
                      <FieldLabel htmlFor="login-user">{t('auth.username')}</FieldLabel>
                      <Input
                        id="login-user"
                        name="username"
                        autoComplete="username webauthn"
                        spellCheck={false}
                        autoCapitalize="none"
                        autoCorrect="off"
                        enterKeyHint="next"
                        placeholder={t('auth.usernamePlaceholder')}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        className={INPUT_CLASS}
                      />
                    </Field>

                    <Field>
                      <div className="flex items-center justify-between gap-2">
                        <FieldLabel htmlFor="login-pwd">{t('auth.password')}</FieldLabel>
                        <Link
                          to="/recovery"
                          onClick={() => {
                            setResetTarget((prev) => prev || username || email)
                            setForgotSent(false)
                          }}
                          className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                        >
                          {t('auth.forgotPassword')}
                        </Link>
                      </div>
                      <InputGroup className={INPUT_GROUP_CLASS}>
                        <InputGroupInput
                          id="login-pwd"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          enterKeyHint="done"
                          placeholder={t('auth.passwordPlaceholder')}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="h-full px-4 text-base md:px-3 md:text-sm"
                        />
                        <InputGroupAddon align="inline-end" className="pr-1.5">
                          <InputGroupButton
                            aria-label={showPassword ? t('pwd.hide') : t('pwd.show')}
                            onClick={() => setShowPassword((prev) => !prev)}
                          >
                            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                          </InputGroupButton>
                        </InputGroupAddon>
                      </InputGroup>
                    </Field>
                  </FieldGroup>

                  <Button type="submit" disabled={anyBusy} className={ACTION_BTN_CLASS}>
                    {busy && <Spinner data-icon="inline-start" />}
                    {t('auth.loginSubmit')}
                  </Button>
                </form>

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Separator className="flex-1" />
                  <span className="shrink-0">{t('auth.orContinueWith')}</span>
                  <Separator className="flex-1" />
                </div>

                <div className="flex flex-col gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={anyBusy}
                    onClick={() => void handleQuickSignIn('passkey')}
                    className={ACTION_BTN_CLASS}
                  >
                    {quickProvider === 'passkey' ? (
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
                      disabled={anyBusy}
                      onClick={() => void handleQuickSignIn('github')}
                      className={ACTION_BTN_CLASS}
                    >
                      {quickProvider === 'github' ? (
                        <Spinner data-icon="inline-start" />
                      ) : (
                        <GitHubIcon />
                      )}
                      {t('auth.githubLogin')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={anyBusy}
                      onClick={() => void handleQuickSignIn('google')}
                      className={ACTION_BTN_CLASS}
                    >
                      {quickProvider === 'google' ? (
                        <Spinner data-icon="inline-start" />
                      ) : (
                        <GoogleIcon />
                      )}
                      {t('auth.googleLogin')}
                    </Button>
                  </div>
                </div>

                {settings.allowRegistration && (
                  <p className="text-center text-sm text-muted-foreground">
                    {t('auth.noAccount')}{' '}
                    <Link
                      to="/register"
                      className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                    >
                      {t('auth.goRegister')}
                    </Link>
                  </p>
                )}
              </>
            )}

            {mode === 'register' && (
              <>
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {t('auth.registerTitle')}
                  </h1>
                  <p className="text-sm text-muted-foreground">{t('auth.registerDesc')}</p>
                </div>

                <form onSubmit={submitAuth} className="flex flex-col gap-5">
                  <FieldGroup className="gap-4">
                    <Field>
                      <FieldLabel htmlFor="reg-user">{t('auth.username')}</FieldLabel>
                      <Input
                        id="reg-user"
                        name="username"
                        autoComplete="username"
                        spellCheck={false}
                        autoCapitalize="none"
                        autoCorrect="off"
                        enterKeyHint="next"
                        placeholder={t('auth.usernameMinPlaceholder')}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        minLength={2}
                        className={INPUT_CLASS}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="reg-email">{t('auth.emailOptional')}</FieldLabel>
                      <Input
                        id="reg-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="reg-pwd">{t('auth.password')}</FieldLabel>
                      <InputGroup className={INPUT_GROUP_CLASS}>
                        <InputGroupInput
                          id="reg-pwd"
                          name="new-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          enterKeyHint="done"
                          placeholder={t('auth.passwordMinPlaceholder')}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          minLength={6}
                          className="h-full px-4 text-base md:px-3 md:text-sm"
                        />
                        <InputGroupAddon align="inline-end" className="pr-1.5">
                          <InputGroupButton
                            aria-label={showPassword ? t('pwd.hide') : t('pwd.show')}
                            onClick={() => setShowPassword((prev) => !prev)}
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
                  </FieldGroup>

                  <Button type="submit" disabled={anyBusy} className={ACTION_BTN_CLASS}>
                    {busy && <Spinner data-icon="inline-start" />}
                    {t('auth.registerSubmit')}
                  </Button>
                </form>

                <p className="text-center text-sm text-muted-foreground">
                  {t('auth.hasAccount')}{' '}
                  <Link
                    to="/login"
                    className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                  >
                    {t('auth.goLogin')}
                  </Link>
                </p>
              </>
            )}

            {mode === 'recovery' && !forgotSent && (
              <>
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {t('auth.forgotTitle')}
                  </h1>
                  <p className="text-sm text-muted-foreground">{t('auth.forgotDesc')}</p>
                </div>

                <form onSubmit={submitForgot} className="flex flex-col gap-5">
                  <FieldGroup className="gap-4">
                    <Field>
                      <FieldLabel htmlFor="forgot-account">
                        {t('auth.forgotAccountLabel')}
                      </FieldLabel>
                      <Input
                        id="forgot-account"
                        name="account"
                        autoComplete="username email"
                        spellCheck={false}
                        autoCapitalize="none"
                        autoCorrect="off"
                        enterKeyHint="done"
                        placeholder={t('auth.forgotAccountPlaceholder')}
                        value={resetTarget}
                        onChange={(e) => setResetTarget(e.target.value)}
                        required
                        className={INPUT_CLASS}
                      />
                    </Field>
                  </FieldGroup>

                  <Button type="submit" disabled={anyBusy} className={ACTION_BTN_CLASS}>
                    {busy && <Spinner data-icon="inline-start" />}
                    {t('auth.forgotSubmit')}
                  </Button>
                </form>

                <div className="flex justify-center">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeftIcon className="size-3.5" />
                    <span>{t('auth.backToLogin')}</span>
                  </Link>
                </div>
              </>
            )}

            {mode === 'recovery' && forgotSent && (
              <div className="flex flex-col items-center gap-5 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-success/12 text-success">
                  <MailCheckIcon className="size-6" />
                </div>

                <div className="flex flex-col gap-1.5">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {t('auth.forgotSentTitle')}
                  </h1>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t('auth.forgotSentDesc', { target: resetTarget.trim() })}
                  </p>
                </div>

                <div className="flex w-full flex-col gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => toast.success(t('auth.forgotResentToast'))}
                    className={ACTION_BTN_CLASS}
                  >
                    {t('auth.forgotResend')}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setForgotSent(false)
                      navigate('/login')
                    }}
                    className={ACTION_BTN_CLASS}
                  >
                    {t('auth.backToLogin')}
                  </Button>
                </div>
              </div>
            )}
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
