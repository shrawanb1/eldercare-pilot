import LoginForm from './login-form'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="w-full max-w-md space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-foreground">
            Eldercare Pilot
          </h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Sign in to access your account
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
