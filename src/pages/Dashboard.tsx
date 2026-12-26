import { Link } from 'react-router-dom';
import { ArrowRight, Plus, FileText, Library, Code2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { Course } from '@/lib/mock-data';
import { req, type CourseContent } from '@/lib/api';
import { auth } from '@/lib/firebase';
export function CourseThumb({ course, className }: { course: Course; className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-lg', className)} style={{ background: `linear-gradient(135deg, ${course.accent[0]}, ${course.accent[1]})` }}>
      <div className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/10" />
      <div className="absolute -bottom-10 left-10 h-24 w-24 rounded-full bg-white/5" />
      <div className="absolute inset-x-4 top-4 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80"><span>{course.language}</span><span>{course.runtime}</span></div>
      <div className="absolute inset-x-4 bottom-4 text-lg font-bold leading-tight text-white drop-shadow-sm">{course.title}</div>
    </div>
  );
}


export default function Dashboard(){
 const {courses,contents,archived} = useStore();
 const recent = courses.filter(c=>!archived.has(c.id)).sort((a,b)=>Number(!!contents[b.id])-Number(!!contents[a.id]) || b.updatedAt.localeCompare(a.updatedAt));
 async function sync(restore:boolean) {
   const uid=auth?.currentUser?.uid;
   if(!uid || !confirm(restore?'Replace local courses with your cloud backup?':'Replace your previous cloud backup?'))return;
   try{
    if(restore){
      const data=await req<{courses:Course[];contents:Record<string,CourseContent>}>('/api/backup');
      if(!Array.isArray(data.courses)||!data.contents||auth?.currentUser?.uid!==uid)throw new Error('Cannot restore this backup.');
      localStorage.setItem('account-'+uid+'-contents',JSON.stringify(data.contents));
      localStorage.setItem('account-'+uid+'-created',JSON.stringify(data.courses));
      location.reload();
    } else {
      await req('/api/backup',{courses,contents});
      toast.success('Cloud backup saved');
    }
   }catch(e){toast.error(e instanceof Error?e.message:'Backup unavailable');}
 }
 return <div className="mx-auto max-w-5xl space-y-8 py-4">
 <div className="flex flex-wrap items-center justify-between gap-4">
 <div><h1 className="font-serif text-4xl tracking-tight">Your workspace</h1>
 <p className="mt-2 text-sm text-muted-foreground">Courses are saved on this device.</p></div>
 <Link to="/courses/new" className="flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-white"><Plus size={18}/>Create course</Link>
 </div>
 <section><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Recent courses</h2><Link className="text-sm font-semibold text-primary" to="/courses">View all →</Link></div>
 <div className="divide-y overflow-hidden rounded-xl border bg-card">
 {recent.slice(0,5).map(c=><Link key={c.id} to={'/studio/'+c.id} className="flex items-center gap-4 p-4 hover:bg-muted sm:p-5">
 <span className="rounded-lg bg-muted p-3 text-primary"><FileText size={20}/></span>
 <div className="min-w-0 flex-1"><h3 className="font-semibold">{c.title}</h3><p className="mt-1 text-sm text-muted-foreground">{c.language} · {c.slides} slides · {contents[c.id]?.live ? c.status : 'Sample'}</p></div>
 <ArrowRight size={17}/></Link>)}
 {!recent.length && <p className="p-5">Create a course to begin.</p>}</div></section>
 <nav aria-label="Course tools" className="grid gap-3 sm:grid-cols-3">
 {([[Library,'Resources','resources'],[Code2,'Code verification','verification'],[Download,'Exports','exports']] as const).map(([Icon,label,url])=><Link key={url} to={'/'+url} className="flex items-center gap-3 rounded-xl border bg-card p-5 font-medium hover:bg-muted"><Icon size={20}/>{label}</Link>)}
 </nav>
 {auth?.currentUser && <div className="flex gap-5 text-sm font-semibold text-primary"><button onClick={()=>sync(false)}>Back up courses</button><button onClick={()=>sync(true)}>Restore backup</button></div>}
 </div>;
}
