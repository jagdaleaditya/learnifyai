import { Logo } from '@/components/shared/Logo';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, FileDown, Code2 } from 'lucide-react';

export default function Landing(){
 return <div className="brand-home min-h-screen bg-[#f7f7f2] text-[#142f2a]">
 <header className="mx-auto flex max-w-6xl items-center justify-between border-b border-[#ccd6d0] px-6 py-6">
 <Logo />
 <Link className="flex items-center gap-2 font-semibold" to="/login">Get started <ArrowRight size={17}/></Link>
 </header>
 <main className="mx-auto max-w-6xl px-6">
 <div className="grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-24">
 <section>
 <p className="mb-5 text-xs font-bold uppercase tracking-[.18em] text-[#366456]">Course studio for programming teachers</p>
 <h1 className="font-serif text-[clamp(3.1rem,9vw,4.5rem)] leading-[1.01] tracking-[-.045em] lg:text-[82px]">From a topic to <em className="whitespace-nowrap text-[#216952]">a lesson.</em></h1>
 <p className="my-7 max-w-md text-lg leading-8 text-[#405950]">Build slides, annotate examples and write exercises in one place. Review each snippet before bringing it to class.</p>
 <Link to="/login" className="inline-flex items-center gap-4 rounded-lg bg-[#174e40] px-6 py-4 font-semibold text-white hover:bg-[#103a30]">Open the studio <ArrowRight size={18}/></Link>
 </section>
 <figure className="lesson-frame relative min-w-0 rounded-2xl bg-[#dee9df] p-5 sm:p-10">
 <div className="rotate-[-2deg] rounded-xl bg-[#112f2a] p-6 text-white shadow-xl sm:p-9">
 <div className="flex justify-between font-mono text-xs text-[#bbe8ca]"><span>PYTHON / 01</span><span>EXAMPLE</span></div>
 <h2 className="mb-6 mt-9 font-serif text-4xl">A simple loop</h2>
 <pre className="overflow-auto rounded-lg bg-black/25 p-4 text-xs sm:text-sm leading-7 text-[#dcf5e5]"><span className="text-[#d0ef9c]">for</span> n <span className="text-[#d0ef9c]">in</span> range(<span className="text-[#ffc694]">3</span>):{'\n    '}print(n * n)</pre>
 <div className="mt-6 flex justify-between border-t border-white/25 pt-5"><span>Expected output</span><code>0 · 1 · 4</code></div>
 </div>
 <figcaption className="mt-7 text-sm"><strong>Ask your class</strong> &nbsp; Why does the loop stop at 2?</figcaption>
 </figure></div>
 <section aria-label="Features" className="grid gap-8 border-t border-[#ccd6d0] py-9 sm:grid-cols-3">
 {([[BookOpen,'Plan a lesson','Choose the audience, goals and duration.'],[Code2,'Review examples','Check expected output and execution status.'],[FileDown,'Share your work','Export slides, PDFs and code bundles.']] as const).map(([Icon,title,detail])=><div key={String(title)}><span className="mb-3 inline-flex rounded-xl bg-[#e1ede4] p-2.5 text-[#174e40]"><Icon size={21}/></span><h2 className="font-semibold">{String(title)}</h2><p className="mt-1 text-sm text-[#405950]">{String(detail)}</p></div>)}
 </section>
 </main></div>
}
