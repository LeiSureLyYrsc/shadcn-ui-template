import { useState } from 'react'
import { EyeIcon, EyeOffIcon, Layers3Icon, ShieldCheckIcon } from 'lucide-react'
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AuthStage } from '@/components/layout/AuthStage'
import { useAppSettings } from '@/context/app-settings'
import { useAuth } from '@/context/auth'
import { evaluatePasswordStrength } from '@/lib/password'
import { useTransitionNavigate } from '@/lib/view-transition'

export function SetupPage() {
  const { settings } = useAppSettings()
  const { isDemoMode, setupAdmin } = useAuth()
  const transitionNavigate = useTransitionNavigate()
  const [username, setUsername] = useState('admin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)

  const strength = evaluatePasswordStrength(password)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await setupAdmin({ username, email: email || null, password })
      toast.success('管理员初始化完成')
      transitionNavigate('/')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '初始化失败')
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
              初始化 {settings.siteName}
            </CardTitle>
            <CardDescription>创建首个 Root 超级管理员账号</CardDescription>
          </div>
        </CardHeader>
        <form onSubmit={submit}>
          <CardContent className="flex flex-col gap-4">
            <Alert variant="info">
              <ShieldCheckIcon />
              <AlertTitle>首次启动引导</AlertTitle>
              <AlertDescription>
                Root 账号拥有成员管理、站点设置与登录壁纸配置的最高权限。
              </AlertDescription>
            </Alert>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="root-username">管理员用户名</FieldLabel>
                <Input
                  id="root-username"
                  name="username"
                  autoComplete="username"
                  spellCheck={false}
                  autoCapitalize="none"
                  autoCorrect="off"
                  enterKeyHint="next"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  minLength={2}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="root-email">邮箱（可选）</FieldLabel>
                <Input
                  id="root-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="root-password">登录密码</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="root-password"
                    name="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    placeholder="至少 6 位高强度密码"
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
          </CardContent>
          <CardFooter className="flex flex-col gap-2 pt-2">
            <Button type="submit" className="w-full" disabled={busy}>
              {busy && <Spinner data-icon="inline-start" />}
              创建管理员并进入控制台
            </Button>
            {isDemoMode && (
              <div className="flex w-full items-center justify-between pt-1 text-xs text-muted-foreground">
                <span>演示模式预览</span>
                <button
                  type="button"
                  className="text-primary underline-offset-4 hover:underline"
                  onClick={() => transitionNavigate('/login')}
                >
                  前往登录页
                </button>
              </div>
            )}
          </CardFooter>
        </form>
      </Card>
    </AuthStage>
  )
}
