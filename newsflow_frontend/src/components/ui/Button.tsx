import './Button.css'

interface ButtonProps {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'          // ← ДОБАВЛЕНО
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit'
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',                        // ← ДОБАВЛЕНО (значение по умолчанию)
  onClick,
  disabled = false,
  type = 'button',
}: ButtonProps) {
  return (
    <button
      className={`button button-${variant} button-${size}`}  // ← ДОБАВЛЕН button-${size}
      onClick={onClick}
      disabled={disabled}
      type={type}
    >
      {children}
    </button>
  )
}