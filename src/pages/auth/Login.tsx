import { Logo } from '@/components/shared/Logo';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { browserLocalPersistence, browserSessionPersistence, setPersistence, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth, loginWithGoogle } from '@/lib/firebase';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export default function Login({ mode = 'login' }: {mode?: 'login'|'register'|'reset'}) {
 const nav = useNavigate();
 const {login} = useStore();
 const [message,notify] = useState('');
 const [busy,pending] = useState(false);
 const [remember,keep] = useState(false);
 const reset = mode==='reset', register = mode==='register';
 const title = reset ? 'Reset password' : register ? 'Create account' : 'Sign in';
 async function submit(event?:FormEvent<HTMLFormElement>) {
   event?.preventDefault();
   if (!auth || busy) return;
   const fields = event && new FormData(event.currentTarget);
   const email = String(fields?.get('email') ?? '').trim();
   const password = String(fields?.get('password') ?? '');
   pending(true); notify('');
   try {
     if(reset){await sendPasswordResetEmail(auth,email);notify('Check your inbox for reset instructions.');return;}
     await setPersistence(auth,remember ? browserLocalPersistence : browserSessionPersistence);
     if(!fields){
       const result = await loginWithGoogle();
       if(!result.ok) throw new Error();
     } else await (register ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth,email,password);
     nav('/dashboard',{replace:true});
   } catch {notify('Unable to complete this request. Check your details and try again.');}
   finally {pending(false);}
 }
 return <main className="grid min-h-screen place-items-center auth-surface bg-muted p-5">
 <section className="w-full max-w-md rounded-3xl border bg-card p-6 shadow-lg sm:p-10">
 <Link to="/" aria-label="LearnifyAI home" className="inline-flex rounded-xl"><Logo /></Link>
 <h1 className="my-6 font-serif text-4xl tracking-tight">{auth ? title : 'Welcome to the studio'}</h1>
 {auth ? <form onSubmit={submit} className="grid gap-4">
 <label>Email<Input id="email" name="email" type="email" autoComplete="email" required /></label>
 {!reset && <><label>Password<Input id="password" name="password" type="password" autoComplete={register?'new-password':'current-password'} minLength={6} required /></label>
 <label><input type="checkbox" checked={remember} onChange={e=>keep(e.target.checked)}/> Stay signed in on this device</label></>}
 <Button type="submit" disabled={busy}>{reset?'Send reset link':title}</Button>
 {!reset && <Button type="button" variant="outline" disabled={busy} onClick={()=>submit()}>Continue with Google</Button>}
 </form> : <p>Try the studio with a sample course. Your edits stay in this browser.</p>}
 <p role="status" className="my-3">{message}</p>
 {auth && <div className="flex justify-between text-sm text-primary">{mode==='login'?<><Link to="/register">Create account</Link><Link to="/forgot-password">Forgot password?</Link></>:<Link to="/login">Back to sign in</Link>}</div>}
 <Button className="mt-6 w-full" variant={auth?'outline':'default'} disabled={busy} onClick={()=>{login('guest@example.invalid',false,{name:'Guest'});nav('/dashboard')}}>Explore as guest</Button>
 </section></main>;
}
