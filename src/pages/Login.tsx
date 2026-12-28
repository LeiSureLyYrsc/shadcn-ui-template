import { useState } from 'react'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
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
import { Spinner } from '@/components/ui/spinner'
import { AuthStage } from '@/components/layout/AuthStage'
import { useAppSettings } from '@/context/app-settings'
import { useAuth } from '@/context/auth'
import { useI18n } from '@/i18n'
import { evaluatePasswordStrength } from '@/lib/password'
import { useTransitionNavigate } from '@/lib/view-transition'

export function LoginPage() {
  const { settings } = useAppSettings()
  const { user, isDemoMode, login, register } = useAuth()
  const { t } = useI18n()
  const transitionNavigate = useTransitionNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)

  const strength = evaluatePasswordStrength(password)
  const strengthLabel = t(`pwd.${strength.level}`)

  const submit = async (e: React.FormEvent) => {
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

  const toggleMode = (next: 'login' | 'register') => {
    setMode(next)
    setShowPassword(false)
  }

  return (
    <AuthStage wallpapers={settings.authWallpapers}>
      <div className="flex flex-col gap-7">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === 'login' ? t('auth.loginDesc') : t('auth.registerDesc')}
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-6">
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="login-user">{t('auth.username')}</FieldLabel>
              <Input
                id="login-user"
                name="username"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="next"
                placeholder={
                  mode === 'login'
                    ? t('auth.usernamePlaceholder')
                    : t('auth.usernameMinPlaceholder')
                }
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={mode === 'register' ? 2 : undefined}
                className="h-11 rounded-full px-4 text-base md:h-9 md:rounded-lg md:px-3 md:text-sm"
              />
            </Field>

            {mode === 'register' && (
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
                  className="h-11 rounded-full px-4 text-base md:h-9 md:rounded-lg md:px-3 md:text-sm"
                />
              </Field>
            )}

            <Field>
              <FieldLabel htmlFor="login-pwd">{t('auth.password')}</FieldLabel>
              <InputGroup className="h-11 rounded-full md:h-9 md:rounded-lg">
                <InputGroupInput
                  id="login-pwd"
                  name={mode === 'login' ? 'password' : 'new-password'}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  enterKeyHint="done"
                  placeholder={
                    mode === 'login'
                      ? t('auth.passwordPlaceholder')
                      : t('auth.passwordMinPlaceholder')
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={mode === 'register' ? 6 : undefined}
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
              {mode === 'register' && (
                <div className="flex flex-col gap-1.5 pt-1">
                  <Progress value={strength.value} className="h-1.5" />
                  <FieldDescription>{strengthLabel}</FieldDescription>
                </div>
              )}
            </Field>
          </FieldGroup>

          <div className="flex flex-col gap-3">
            <Button
              type="submit"
              disabled={busy}
              className="h-11 w-full rounded-full text-sm font-medium md:h-9 md:rounded-lg"
            >
              {busy && <Spinner data-icon="inline-start" />}
              {mode === 'login' ? t('auth.loginSubmit') : t('auth.registerSubmit')}
            </Button>

            {settings.allowRegistration && (
              <p className="text-center text-sm text-muted-foreground">
                {mode === 'login' ? t('auth.noAccount') : t('auth.hasAccount')}{' '}
                <button
                  type="button"
                  onClick={() => toggleMode(mode === 'login' ? 'register' : 'login')}
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                >
                  {mode === 'login' ? t('auth.goRegister') : t('auth.goLogin')}
                </button>
              </p>
            )}
          </div>
        </form>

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
