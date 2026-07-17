import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getUserRole } from '../get-user-role'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isLoginPage = request.nextUrl.pathname.startsWith('/login')
  const isApiRoute = request.nextUrl.pathname.startsWith('/api')

  if (!user && !isLoginPage && !isApiRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user && isLoginPage) {
    const role = await getUserRole(supabase)
    const url = request.nextUrl.clone()
    if (role?.role === 'visitor') {
      url.pathname = '/visits/new'
    } else if (role?.role === 'supervisor') {
      url.pathname = '/supervisor'
    } else {
      url.pathname = '/dashboard'
    }
    return NextResponse.redirect(url)
  }

  // Also enforce role-based routes if they try to access the wrong one
  if (user && !isLoginPage && !isApiRoute) {
    const role = await getUserRole(supabase)
    
    if (role?.role === 'family' && (request.nextUrl.pathname.startsWith('/visits') || request.nextUrl.pathname.startsWith('/supervisor'))) {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }

    if (role?.role === 'visitor' && (request.nextUrl.pathname.startsWith('/dashboard') || request.nextUrl.pathname.startsWith('/supervisor'))) {
      const url = request.nextUrl.clone()
      url.pathname = '/visits/new'
      return NextResponse.redirect(url)
    }
    
    if (role?.role === 'supervisor' && (request.nextUrl.pathname.startsWith('/dashboard') || request.nextUrl.pathname.startsWith('/visits'))) {
      const url = request.nextUrl.clone()
      url.pathname = '/supervisor'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
