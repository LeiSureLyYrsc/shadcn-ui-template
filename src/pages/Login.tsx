import { useState } from 'react'
import { EyeIcon, EyeOffIcon, Layers3Icon } from 'lucide-react'
import { toast } from 'sonner'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AuthStage } from '@/components/layout/AuthStage'
import { useAppSettings } from '@/context/app-settings'
import { useAuth } from '@/context/auth'
import { evaluatePasswordStrength } from '@/lib/password'
import { useTransitionNavigate } from '@/lib/view-transition'

export function LoginPage() {
  const { settings } = useAppSettings()
  const { user, isDemoMode, login, register } = useAuth()
  const transitionNavigate = useTransitionNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)

  const strength = evaluatePasswordStrength(password)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      if (mode === 'login') {
        await login({ username, password })
        toast.success('登录成功')
      } else {
        await register({ username, email: email || null, password })
        toast.success('注册成功')
      }
      transitionNavigate('/')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '操作失败')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthStage wallpapers={settings.authWallpapers}>
      <Card className="overflow-hidden border-border/70 bg-card/88 shadow-2xl backdrop-blur-xl">
        <div className="app-accent-bar h-0.5 w-full" aria-hidden="true" />
        <CardHeader className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Layers3Icon />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-base leading-tight font-semibold tracking-tight">
                {settings.siteName}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {settings.siteSubtitle}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl tracking-tight">
              {mode === 'login' ? '登录控制台' : '创建新账号'}
            </CardTitle>
            <CardDescription>
              {mode === 'login'
                ? '输入账号凭据以访问控制台工作台与系统配置。'
                : '注册后即可进入工作台体验完整界面与交互组件。'}
            </CardDescription>
          </div>
        </CardHeader>
        <form onSubmit={submit}>
          <CardContent className="flex flex-col gap-4">
            <Tabs
              value={mode}
              onValueChange={(v) => {
                setMode(v as 'login' | 'register')
                setShowPassword(false)
              }}
            >
              {settings.allowRegistration && (
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">账号登录</TabsTrigger>
                  <TabsTrigger value="register">注册新用户</TabsTrigger>
                </TabsList>
              )}
              <TabsContent value="login" className="app-tab-enter pt-2">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="login-user">用户名</FieldLabel>
                    <Input
                      id="login-user"
                      name="username"
                      autoComplete="username"
                      spellCheck={false}
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="next"
                      placeholder="输入用户名"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="login-pwd">密码</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id="login-pwd"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        enterKeyHint="done"
                        placeholder="输入登录密码"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          aria-label={showPassword ? '隐藏密码' : '显示密码'}
                          onClick={() => setShowPassword((prev) => !prev)}
                        >
                          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                  </Field>
                </FieldGroup>
              </TabsContent>
              <TabsContent value="register" className="app-tab-enter pt-2">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="reg-user">用户名</FieldLabel>
                    <Input
                      id="reg-user"
                      name="username"
                      autoComplete="username"
                      spellCheck={false}
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="next"
                      placeholder="至少 2 个字符"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      minLength={2}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="reg-email">邮箱（可选）</FieldLabel>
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
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="reg-pwd">密码</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id="reg-pwd"
                        name="new-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        enterKeyHint="done"
                        placeholder="至少 6 位字符"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          aria-label={showPassword ? '隐藏密码' : '显示密码'}
                          onClick={() => setShowPassword((prev) => !prev)}
                        >
                          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    <div className="flex flex-col gap-1.5 pt-1">
                      <Progress value={strength.value} className="h-1.5" />
                      <FieldDescription>{strength.label}</FieldDescription>
                    </div>
                  </Field>
                </FieldGroup>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="flex flex-col gap-2 pt-2">
            <Button type="submit" className="w-full" disabled={busy}>
              {busy && <Spinner data-icon="inline-start" />}
              {mode === 'login' ? '登录控制台' : '创建账号并登录'}
            </Button>
            {isDemoMode && (
              <div className="flex w-full items-center justify-between pt-1 text-xs text-muted-foreground">
                <span>演示模式：任意用户名密码即可进入</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="text-primary underline-offset-4 hover:underline"
                    onClick={() => transitionNavigate('/setup')}
                  >
                    初始化页
                  </button>
                  {user && (
                    <button
                      type="button"
                      className="text-primary underline-offset-4 hover:underline"
                      onClick={() => transitionNavigate('/')}
                    >
                      返回控制台
                    </button>
                  )}
                </div>
              </div>
            )}
          </CardFooter>
        </form>
      </Card>
    </AuthStage>
  )
}
