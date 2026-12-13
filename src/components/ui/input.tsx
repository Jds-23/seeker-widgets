import { cn } from '@/lib/utils'
import { Platform, TextInput } from 'react-native'

function Input({ className, ...props }: React.ComponentProps<typeof TextInput> & React.RefAttributes<TextInput>) {
  return (
    <TextInput
      // Uniwind maps placeholder color through this prop (Nativewind used placeholderClassName).
      placeholderTextColorClassName="accent-muted-foreground"
      className={cn(
        'border-input text-foreground flex min-h-13 w-full min-w-0 flex-row items-center rounded-[17px] border bg-transparent px-4 py-2 font-sans text-base leading-5',
        props.editable === false &&
          cn('opacity-50', Platform.select({ web: 'disabled:pointer-events-none disabled:cursor-not-allowed' })),
        Platform.select({
          web: cn(
            'placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground outline-none transition-[color,box-shadow] md:text-sm',
            'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
            'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
          ),
          native: 'placeholder:text-muted-foreground',
        }),
        className,
      )}
      {...props}
    />
  )
}

export { Input }
