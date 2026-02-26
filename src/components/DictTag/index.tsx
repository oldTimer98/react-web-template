import { Tag } from 'antd'
import type { DictItem } from '@/hooks/useDict'

const TAG_COLOR_MAP: Record<string, string> = {
  success: 'green',
  warning: 'orange',
  danger: 'red',
  info: 'default',
  primary: 'blue',
}

interface DictTagProps {
  options: DictItem[]
  value?: string | number
}

export default function DictTag({ options, value }: DictTagProps) {
  const val = String(value ?? '')
  const dict = options.find((d) => d.value === val)
  if (!dict) return <span>{val}</span>
  const color = TAG_COLOR_MAP[dict.elTagType || ''] || undefined
  return <Tag color={color}>{dict.label}</Tag>
}
