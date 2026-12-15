type ContainerProps = {
  children: React.ReactNode
  className?: string
  as?: 'div' | 'section' | 'header' | 'footer'
}

export default function Container({ children, className = '', as: Tag = 'div' }: ContainerProps) {
  return (
    <Tag
      className={`mx-auto w-full max-w-[var(--brand-container-max)] px-[var(--brand-container-padding)] ${className}`}
    >
      {children}
    </Tag>
  )
}