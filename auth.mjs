import { createClient } from '@supabase/supabase-js'

export function managedAuth(env) {
  if (env.AUTH_MODE !== 'supabase') return null
  const url = new URL(env.SUPABASE_URL || 'invalid:', 'https://localhost')
  const key = env.SUPABASE_PUBLISHABLE_KEY
  const admin = env.ADMIN_EMAIL?.trim().toLowerCase()
  if (url.protocol !== 'https:' || url.hostname === 'localhost' || !key || !admin) {
    throw new Error('Para Supabase, completa SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY y ADMIN_EMAIL en .env.')
  }
  const client = () => createClient(url.origin, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, flowType: 'implicit' },
    global: { fetch: (input, options) => fetch(input, { ...options, signal: AbortSignal.timeout(12000) }) },
  })
  return {
    namespace: url.origin,
    admin,
    register: ({ email, password, name }) => client().auth.signUp({
      email, password,
      options: { data: { name }, ...(env.APP_URL ? { emailRedirectTo: env.APP_URL } : {}) },
    }),
    requestReset: email => client().auth.resetPasswordForEmail(email, {redirectTo: env.APP_URL}),
    completeReset: async (accessToken, password) => {
      const instance = client()
      const {data,error}=await instance.auth.getUser(accessToken)
      if(error || !data.user) return {error: error || new Error('Invalid token')}
      return await fetch(url.origin+'/auth/v1/user',{method:'PUT',headers:{apikey:key,Authorization:'Bearer '+accessToken,'Content-Type':'application/json'},body:JSON.stringify({password}),signal:AbortSignal.timeout(12000)}).then(async response=>({error:response.ok?null:new Error('Reset failed')}))
    },
    login: (email, password) => client().auth.signInWithPassword({ email, password }),
  }
}
