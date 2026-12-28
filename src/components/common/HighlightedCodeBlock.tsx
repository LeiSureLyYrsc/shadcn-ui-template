import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { useHighlightedCode } from '@/hooks/use-highlighted-code'

interface HighlightedCodeBlockProps {
  code: string
  language?: string
  title?: string
  wrap?: boolean
  lineNumbers?: boolean
  size?: 'default' | 'sm'
  className?: string
}

export function HighlightedCodeBlock({
  code,
  language = 'text',
  title,
  wrap = false,
  lineNumbers = false,
  size = 'default',
  className,
}: HighlightedCodeBlockProps) {
  const lines = useHighlightedCode(code, language)

  return (
    <CodeBlock size={size} className={className}>
      {title && (
        <CodeBlockHeader>
          <CodeBlockTitle>{title}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
      )}
      {!title && (
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      )}
      <CodeBlockContent wrap={wrap} lineNumbers={lineNumbers}>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}
