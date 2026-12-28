export interface PasswordStrength {
  value: number
  label: string
}

export function evaluatePasswordStrength(pwd: string): PasswordStrength {
  if (!pwd) return { value: 0, label: '请输入至少 6 位密码' }
  let score = 0
  if (pwd.length >= 6) score += 25
  if (pwd.length >= 10) score += 25
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 20
  if (/\d/.test(pwd)) score += 15
  if (/[^A-Za-z0-9]/.test(pwd)) score += 15
  const clamped = Math.min(100, score)
  if (clamped < 45) return { value: clamped, label: '强度偏弱，建议混合大小写、数字与符号' }
  if (clamped < 75) return { value: clamped, label: '强度良好' }
  return { value: clamped, label: '强度很高' }
}
