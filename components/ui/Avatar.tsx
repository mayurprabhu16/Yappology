import { getInitials, getAvatarGradient } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface AvatarProps {
  username: string
  avatarUrl?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg'
  isOnline?: boolean
  className?: string
}

const sizeClasses = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-9 h-9 text-sm',
  md: 'w-11 h-11 text-base',
  lg: 'w-14 h-14 text-lg',
}

const dotSizeClasses = {
  xs: 'w-2 h-2 border',
  sm: 'w-2.5 h-2.5 border',
  md: 'w-3 h-3 border-2',
  lg: 'w-3.5 h-3.5 border-2',
}

export default function Avatar({
  username,
  avatarUrl,
  size = 'md',
  isOnline,
  className,
}: AvatarProps) {
  const gradient = getAvatarGradient(username)
  const initials = getInitials(username)

  return (
    <div className={cn('relative flex-shrink-0', className)}>
      <div
        className={cn(
          sizeClasses[size],
          'rounded-full flex items-center justify-center font-semibold text-white overflow-hidden select-none',
          !avatarUrl && `bg-gradient-to-br ${gradient}`
        )}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt={username} className="w-full h-full object-cover" />
        ) : (
          initials
        )}
      </div>

      {isOnline !== undefined && (
        <span
          className={cn(
            dotSizeClasses[size],
            'absolute bottom-0 right-0 rounded-full border-bg-secondary',
            isOnline ? 'bg-online online-pulse' : 'bg-offline'
          )}
        />
      )}
    </div>
  )
}
