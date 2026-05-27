import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

interface AuthFormWrapperProps {
  title:     string
  subtitle?: string
  children:  React.ReactNode
}

export default function AuthFormWrapper({ title, subtitle, children }: AuthFormWrapperProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="text-2xl font-bold text-primary tracking-tight">MentoPass</span>
        </div>

        <Card className="shadow-md border-border/60">
          <CardHeader className="pb-2 pt-6 px-6">
            <CardTitle className="text-xl font-bold text-foreground">{title}</CardTitle>
            {subtitle && (
              <CardDescription className="text-sm">{subtitle}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="px-6 pb-6 pt-4">
            {children}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
